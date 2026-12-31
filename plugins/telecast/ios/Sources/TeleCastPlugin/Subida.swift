import Foundation
import CryptoKit

// El celular baja el canal (desde Argentina) y lo va subiendo a dmith.app; el Chromecast lo mira desde ahí por https.
final class Subida {
    static let shared = Subida()
    private let base = "https://dmith.app/api/tv"
    private var activa: UUID?
    private let sesionHTTP: URLSession = {
        let c = URLSessionConfiguration.default
        c.timeoutIntervalForRequest = 20
        c.requestCachePolicy = .reloadIgnoringLocalCacheData
        return URLSession(configuration: c)
    }()

    func parar() { activa = nil; Relevo.shared.dormir() }

    // Arranca y avisa con el link cuando ya hay video subido (o error)
    func arrancar(fuente: String, ref: String?, ua: String?, listo: @escaping (String?) -> Void) {
        let id = UUID(); activa = id
        let ses = String((0..<16).map { _ in "0123456789abcdef".randomElement()! })
        let firma = SHA256.hash(data: Data((ses + "mitele-sube-2026").utf8)).map { String(format: "%02x", $0) }.joined().prefix(16)
        Relevo.shared.mantenerDespierto()
        DispatchQueue.global(qos: .userInitiated).async {
            self.bucle(id: id, fuente: fuente, ref: ref, ua: ua, ses: ses, firma: String(firma), listo: listo)
        }
    }

    private func pedir(_ u: URL, _ ref: String?, _ ua: String?) -> (Data, URL)? {
        var r = URLRequest(url: u)
        r.setValue(ua ?? "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1", forHTTPHeaderField: "User-Agent")
        if let ref = ref, !ref.isEmpty { r.setValue(ref, forHTTPHeaderField: "Referer") }
        let sem = DispatchSemaphore(value: 0); var out: (Data, URL)?
        sesionHTTP.dataTask(with: r) { d, resp, _ in
            if let d = d, let h = resp as? HTTPURLResponse, h.statusCode < 400 { out = (d, h.url ?? u) }
            sem.signal()
        }.resume()
        _ = sem.wait(timeout: .now() + 25)
        return out
    }
    private func subir(_ ses: String, _ firma: String, _ nombre: String, _ datos: Data) -> Bool {
        guard let u = URL(string: "\(base)/sube/\(ses)/\(nombre)") else { return false }
        var r = URLRequest(url: u); r.httpMethod = "POST"; r.setValue(firma, forHTTPHeaderField: "x-firma")
        r.setValue("application/octet-stream", forHTTPHeaderField: "Content-Type")
        let sem = DispatchSemaphore(value: 0); var ok = false
        sesionHTTP.uploadTask(with: r, from: datos) { _, resp, _ in ok = (resp as? HTTPURLResponse)?.statusCode == 200; sem.signal() }.resume()
        _ = sem.wait(timeout: .now() + 30)
        return ok
    }

    private struct Pedazo { let seq: Int; let dur: Double; let url: URL }

    private func bucle(id: UUID, fuente: String, ref: String?, ua: String?, ses: String, firma: String, listo: @escaping (String?) -> Void) {
        var avisado = false
        func avisar(_ l: String?) { if !avisado { avisado = true; listo(l) } }
        guard var lista = URL(string: fuente) else { avisar(nil); return }
        // si es lista maestra, elegir una calidad media (que el celu pueda subir)
        if let (d, final) = pedir(lista, ref, ua), let txt = String(data: d, encoding: .utf8), txt.contains("#EXT-X-STREAM-INF") {
            let ls = txt.components(separatedBy: .newlines)
            var vars: [(Int, URL)] = []
            for (k, l) in ls.enumerated() where l.hasPrefix("#EXT-X-STREAM-INF") {
                let bw = Int(l.components(separatedBy: "BANDWIDTH=").dropFirst().first?.components(separatedBy: ",").first ?? "") ?? 0
                if let u = ls[(k + 1)...].first(where: { !$0.isEmpty && !$0.hasPrefix("#") }), let uu = URL(string: u.trimmingCharacters(in: .whitespaces), relativeTo: final) { vars.append((bw, uu.absoluteURL)) }
            }
            vars.sort { $0.0 < $1.0 }
            if let v = vars.last(where: { $0.0 <= 3_000_000 }) ?? vars.first { lista = v.1 }
        }
        var subidos: [(Int, Double)] = []   // (seq, duración)
        var ultimo = -1
        var fallos = 0
        var objetivo = 6.0
        while activa == id {
            guard let (d, final) = pedir(lista, ref, ua), let txt = String(data: d, encoding: .utf8), txt.hasPrefix("#EXTM3U") else {
                fallos += 1; if fallos > 4 { avisar(nil); return }
                Thread.sleep(forTimeInterval: 2); continue
            }
            if txt.contains("#EXT-X-KEY:METHOD=AES") { avisar(nil); return } // señal cifrada: no se puede
            var seq = 0, pedazos: [Pedazo] = [], dur = 0.0
            for l0 in txt.components(separatedBy: .newlines) {
                let l = l0.trimmingCharacters(in: .whitespaces)
                if l.hasPrefix("#EXT-X-MEDIA-SEQUENCE:") { seq = Int(l.dropFirst(22)) ?? 0 }
                else if l.hasPrefix("#EXT-X-TARGETDURATION:") { objetivo = Double(l.dropFirst(22)) ?? 6 }
                else if l.hasPrefix("#EXTINF:") { dur = Double(l.dropFirst(8).components(separatedBy: ",").first ?? "") ?? 6 }
                else if !l.isEmpty && !l.hasPrefix("#") {
                    if let u = URL(string: l, relativeTo: final) { pedazos.append(Pedazo(seq: seq, dur: dur, url: u.absoluteURL)) }
                    seq += 1
                }
            }
            if ultimo < 0 { ultimo = (pedazos.dropLast(3).last?.seq) ?? -1 }   // arrancar cerca del vivo
            var nuevos = false
            for p in pedazos where p.seq > ultimo && activa == id {
                guard let (datos, _) = pedir(p.url, ref, ua), datos.count > 1000 else { fallos += 1; break }
                if !subir(ses, firma, "\(p.seq).ts", datos) { fallos += 1; break }
                fallos = 0; ultimo = p.seq; subidos.append((p.seq, p.dur)); nuevos = true
                if subidos.count > 8 { subidos.removeFirst(subidos.count - 8) }
            }
            if nuevos, let primero = subidos.first {
                var m = "#EXTM3U\n#EXT-X-VERSION:3\n#EXT-X-TARGETDURATION:\(Int(ceil(subidos.map { $0.1 }.max() ?? objetivo)))\n#EXT-X-MEDIA-SEQUENCE:\(primero.0)\n"
                for (s, du) in subidos { m += "#EXTINF:\(String(format: "%.3f", du)),\n\(s).ts\n" }
                if subir(ses, firma, "index.m3u8", Data(m.utf8)), subidos.count >= 2 {
                    avisar("\(base)/vivo/\(ses)/index.m3u8")
                }
            }
            if fallos > 6 && !avisado { avisar(nil); return }
            Thread.sleep(forTimeInterval: max(1.0, objetivo / 3))
        }
    }
}
