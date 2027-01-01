import Foundation
import UIKit
import ReplayKit
import AVFoundation
import CoreImage
import CryptoKit
import UniformTypeIdentifiers

// Duplicar pantalla: filma la pantalla de Mi Tele (solo el recuadro del video), la convierte en
// pedacitos de video HLS (fMP4) y los sube a dmith.app; el Chromecast los mira desde ahí por https.
// El video de la página oficial se sigue pidiendo desde la página oficial, en el celular.
final class Espejo: NSObject, AVAssetWriterDelegate {
    static let shared = Espejo()
    private let base = "https://dmith.app/api/tv"
    private let lock = NSLock()
    private let subidas = DispatchQueue(label: "mitele.espejo.subidas")
    private let http: URLSession = {
        let c = URLSessionConfiguration.default
        c.timeoutIntervalForRequest = 20
        c.requestCachePolicy = .reloadIgnoringLocalCacheData
        return URLSession(configuration: c)
    }()
    private let ci = CIContext(options: [.useSoftwareRenderer: false])

    // recorte en puntos de la ventana (lo manda la página)
    var recorte: CGRect = .zero

    private(set) var activo = false
    private var ses = "", firma = ""
    private var writer: AVAssetWriter?
    private var vIn: AVAssetWriterInput?, aIn: AVAssetWriterInput?
    private var adaptador: AVAssetWriterInputPixelBufferAdaptor?
    private var primerVideo: CMTime?, inicio: CMTime?
    private var vioAudio = false
    private var ultimoCuadro = CMTime.invalid
    private var nro = 0
    private var pedazos: [(Int, Double)] = []
    private var avisar: ((String?) -> Void)?
    private var tiempoAvisar: DispatchWorkItem?

    let ancho = 1280, alto = 720

    func arrancar(listo: @escaping (String?) -> Void) {
        lock.lock(); defer { lock.unlock() }
        if activo { listo(nil); return }
        ses = String((0..<16).map { _ in "0123456789abcdef".randomElement()! })
        firma = String(SHA256.hash(data: Data((ses + "mitele-sube-2026").utf8)).map { String(format: "%02x", $0) }.joined().prefix(16))
        writer = nil; vIn = nil; aIn = nil; adaptador = nil; primerVideo = nil; inicio = nil
        vioAudio = false; ultimoCuadro = .invalid; nro = 0; pedazos = []
        avisar = listo; activo = true
        let t = DispatchWorkItem { [weak self] in self?.darAviso(nil) }
        tiempoAvisar = t
        DispatchQueue.main.asyncAfter(deadline: .now() + 25, execute: t)

        let rec = RPScreenRecorder.shared()
        rec.isMicrophoneEnabled = false
        rec.startCapture(handler: { [weak self] buf, tipo, error in
            guard let self = self, error == nil else { return }
            self.recibir(buf, tipo)
        }, completionHandler: { [weak self] error in
            if error != nil { self?.parar(); self?.darAviso(nil) }
        })
    }

    func parar() {
        lock.lock()
        let estaba = activo
        activo = false
        let w = writer; writer = nil
        lock.unlock()
        if estaba { RPScreenRecorder.shared().stopCapture(handler: nil) }
        if let w = w, w.status == .writing { w.cancelWriting() }
        tiempoAvisar?.cancel()
    }

    private func darAviso(_ link: String?) {
        let a: ((String?) -> Void)?
        lock.lock(); a = avisar; avisar = nil; lock.unlock()
        tiempoAvisar?.cancel()
        if let a = a { DispatchQueue.main.async { a(link) } }
    }

    // ---- cuadros que llegan de la pantalla ----
    private func recibir(_ buf: CMSampleBuffer, _ tipo: RPSampleBufferType) {
        lock.lock(); defer { lock.unlock() }
        guard activo, CMSampleBufferDataIsReady(buf) else { return }
        let pts = CMSampleBufferGetPresentationTimeStamp(buf)
        switch tipo {
        case .video:
            if primerVideo == nil { primerVideo = pts }
            // esperar 1 segundo para saber si hay sonido antes de armar el archivo
            if writer == nil {
                if let p = primerVideo, CMTimeGetSeconds(CMTimeSubtract(pts, p)) >= 1.0 { armar(en: pts) } else { return }
            }
            guard let w = writer, w.status == .writing, let vIn = vIn, let ad = adaptador, vIn.isReadyForMoreMediaData else { return }
            if ultimoCuadro.isValid && CMTimeGetSeconds(CMTimeSubtract(pts, ultimoCuadro)) < 1.0 / 31.0 { return } // 30 cuadros por segundo
            guard let img = CMSampleBufferGetImageBuffer(buf), let pool = ad.pixelBufferPool else { return }
            var salida: CVPixelBuffer?
            CVPixelBufferPoolCreatePixelBuffer(nil, pool, &salida)
            guard let out = salida else { return }
            ci.render(recortar(img), to: out)
            if ad.append(out, withPresentationTime: pts) { ultimoCuadro = pts }
        case .audioApp:
            vioAudio = true
            guard let w = writer, w.status == .writing, let aIn = aIn, let ini = inicio, CMTimeCompare(pts, ini) >= 0, aIn.isReadyForMoreMediaData else { return }
            aIn.append(buf)
        default: break
        }
    }

    // Recorta el recuadro del video y lo lleva a 1280x720
    private func recortar(_ img: CVPixelBuffer) -> CIImage {
        var im = CIImage(cvPixelBuffer: img)
        let bw = CGFloat(CVPixelBufferGetWidth(img)), bh = CGFloat(CVPixelBufferGetHeight(img))
        let pantalla = UIScreen.main.bounds.size
        let s = bw / max(pantalla.width, 1)
        var r = recorte
        if r.width < 20 || r.height < 20 { r = CGRect(x: 0, y: (pantalla.height - pantalla.width * 9 / 16) / 2, width: pantalla.width, height: pantalla.width * 9 / 16) }
        let rp = CGRect(x: r.minX * s, y: bh - r.maxY * s, width: r.width * s, height: r.height * s).intersection(CGRect(x: 0, y: 0, width: bw, height: bh))
        if !rp.isEmpty { im = im.cropped(to: rp).transformed(by: CGAffineTransform(translationX: -rp.minX, y: -rp.minY)) }
        let e = min(CGFloat(ancho) / im.extent.width, CGFloat(alto) / im.extent.height)
        im = im.transformed(by: CGAffineTransform(scaleX: e, y: e))
        let dx = (CGFloat(ancho) - im.extent.width) / 2, dy = (CGFloat(alto) - im.extent.height) / 2
        im = im.transformed(by: CGAffineTransform(translationX: dx, y: dy))
        let negro = CIImage(color: .black).cropped(to: CGRect(x: 0, y: 0, width: ancho, height: alto))
        return im.composited(over: negro)
    }

    private func armar(en pts: CMTime) {
        guard let tipo = UTType(AVFileType.mp4.rawValue) else { return }
        let w = AVAssetWriter(contentType: tipo)
        w.outputFileTypeProfile = .mpeg4AppleHLS
        w.preferredOutputSegmentInterval = CMTime(seconds: 2, preferredTimescale: 1)
        w.initialSegmentStartTime = pts
        w.delegate = self
        let v = AVAssetWriterInput(mediaType: .video, outputSettings: [
            AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: ancho, AVVideoHeightKey: alto,
            AVVideoCompressionPropertiesKey: [
                AVVideoAverageBitRateKey: 3_000_000,
                AVVideoMaxKeyFrameIntervalDurationKey: 2,
                AVVideoExpectedSourceFrameRateKey: 30,
                AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
                AVVideoAllowFrameReorderingKey: false
            ]
        ])
        v.expectsMediaDataInRealTime = true
        let ad = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: v, sourcePixelBufferAttributes: [
            kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
            kCVPixelBufferWidthKey as String: ancho, kCVPixelBufferHeightKey as String: alto,
            kCVPixelBufferIOSurfacePropertiesKey as String: [:]
        ])
        guard w.canAdd(v) else { return }
        w.add(v)
        if vioAudio {
            let a = AVAssetWriterInput(mediaType: .audio, outputSettings: [
                AVFormatIDKey: kAudioFormatMPEG4AAC, AVNumberOfChannelsKey: 2,
                AVSampleRateKey: 48000, AVEncoderBitRateKey: 128000
            ])
            a.expectsMediaDataInRealTime = true
            if w.canAdd(a) { w.add(a); aIn = a }
        }
        guard w.startWriting() else { return }
        w.startSession(atSourceTime: pts)
        writer = w; vIn = v; adaptador = ad; inicio = pts
    }

    // ---- pedacitos listos: subir ----
    func assetWriter(_ writer: AVAssetWriter, didOutputSegmentData segmentData: Data, segmentType: AVAssetSegmentType, segmentReport: AVAssetSegmentReport?) {
        let (s, f) = (ses, firma)
        if segmentType == .initialization {
            subidas.async { _ = self.subir(s, f, "init.mp4", segmentData) }
            return
        }
        let dur = segmentReport?.trackReports.first(where: { $0.mediaType == .video }).map { CMTimeGetSeconds($0.duration) } ?? 2.0
        lock.lock(); let n = nro; nro += 1; lock.unlock()
        subidas.async {
            guard self.activo, s == self.ses else { return }
            guard self.subir(s, f, "\(n).m4s", segmentData) else { return }
            self.pedazos.append((n, dur))
            if self.pedazos.count > 6 { self.pedazos.removeFirst(self.pedazos.count - 6) }
            let primero = self.pedazos.first!.0
            let maxDur = Int(ceil(self.pedazos.map { $0.1 }.max() ?? 2))
            var m = "#EXTM3U\n#EXT-X-VERSION:7\n#EXT-X-TARGETDURATION:\(max(maxDur, 2))\n#EXT-X-MEDIA-SEQUENCE:\(primero)\n#EXT-X-INDEPENDENT-SEGMENTS\n#EXT-X-MAP:URI=\"init.mp4\"\n"
            for (k, d) in self.pedazos { m += "#EXTINF:\(String(format: "%.3f", d)),\n\(k).m4s\n" }
            if self.subir(s, f, "index.m3u8", Data(m.utf8)), self.pedazos.count >= 3 {
                self.darAviso("\(self.base)/vivo/\(s)/index.m3u8")
            }
        }
    }

    private func subir(_ ses: String, _ firma: String, _ nombre: String, _ datos: Data) -> Bool {
        guard let u = URL(string: "\(base)/sube/\(ses)/\(nombre)") else { return false }
        var r = URLRequest(url: u); r.httpMethod = "POST"
        r.setValue(firma, forHTTPHeaderField: "x-firma")
        r.setValue("application/octet-stream", forHTTPHeaderField: "Content-Type")
        let sem = DispatchSemaphore(value: 0); var ok = false
        http.uploadTask(with: r, from: datos) { _, resp, _ in ok = (resp as? HTTPURLResponse)?.statusCode == 200; sem.signal() }.resume()
        _ = sem.wait(timeout: .now() + 20)
        return ok
    }
}
