import Foundation
import Network
import AVFoundation

// Pasador local: el celular le pasa al Chromecast la señal que bajó él mismo (desde Argentina),
// por el wifi de la casa, agregando el permiso (CORS) que el Chromecast necesita.
final class Relevo {
    static let shared = Relevo()
    private let cola = DispatchQueue(label: "mitele.relevo")
    private var listener: NWListener?
    private(set) var puerto: UInt16 = 0
    let clave = String(UUID().uuidString.prefix(8)).lowercased()
    private lazy var sesion: URLSession = {
        let c = URLSessionConfiguration.default
        c.timeoutIntervalForRequest = 15
        c.requestCachePolicy = .reloadIgnoringLocalCacheData
        c.httpMaximumConnectionsPerHost = 8
        return URLSession(configuration: c)
    }()
    private var despierto: AVAudioPlayer?

    func arrancar() -> Bool {
        if listener != nil && puerto != 0 { return true }
        for p in [8765, 8766, 8767, 0] {
            do {
                let l = p == 0 ? try NWListener(using: .tcp) : try NWListener(using: .tcp, on: NWEndpoint.Port(rawValue: UInt16(p))!)
                l.newConnectionHandler = { [weak self] c in self?.atender(c) }
                let listo = DispatchSemaphore(value: 0)
                l.stateUpdateHandler = { st in
                    switch st { case .ready, .failed, .cancelled: listo.signal(); default: break }
                }
                l.start(queue: cola)
                _ = listo.wait(timeout: .now() + 2)
                if let pp = l.port?.rawValue, pp != 0 { listener = l; puerto = pp; return true }
                l.cancel()
            } catch { continue }
        }
        return false
    }

    // Link para el Chromecast: http://IP-del-celu:puerto/clave/r?u=...
    func link(_ fuente: String, ref: String?, ua: String?) -> String? {
        guard arrancar(), let ip = ipWifi() else { return nil }
        mantenerDespierto()
        return "http://\(ip):\(puerto)" + ruta(fuente, ref: ref, ua: ua)
    }

    private func ruta(_ u: String, ref: String?, ua: String?) -> String {
        var s = "/\(clave)/r?u=\(b64(u))"
        if let r = ref, !r.isEmpty { s += "&f=\(b64(r))" }
        if let a = ua, !a.isEmpty { s += "&a=\(b64(a))" }
        return s
    }

    // Que la app no se duerma mientras pasa la señal (audio en silencio)
    func mantenerDespierto() {
        if despierto != nil { return }
        DispatchQueue.main.async {
            try? AVAudioSession.sharedInstance().setCategory(.playback, options: [.mixWithOthers])
            try? AVAudioSession.sharedInstance().setActive(true)
            let n = 8000; var d = Data()
            func u32(_ v: UInt32) { var x = v.littleEndian; d.append(Data(bytes: &x, count: 4)) }
            func u16(_ v: UInt16) { var x = v.littleEndian; d.append(Data(bytes: &x, count: 2)) }
            d.append("RIFF".data(using: .ascii)!); u32(UInt32(36 + n * 2)); d.append("WAVE".data(using: .ascii)!)
            d.append("fmt ".data(using: .ascii)!); u32(16); u16(1); u16(1); u32(8000); u32(16000); u16(2); u16(16)
            d.append("data".data(using: .ascii)!); u32(UInt32(n * 2)); d.append(Data(count: n * 2))
            if let p = try? AVAudioPlayer(data: d) { p.numberOfLoops = -1; p.volume = 0; p.play(); self.despierto = p }
        }
    }
    func dormir() { DispatchQueue.main.async { self.despierto?.stop(); self.despierto = nil } }

    // ---------- servidor ----------
    private func atender(_ c: NWConnection) {
        c.start(queue: cola)
        leer(c, Data())
    }
    private func leer(_ c: NWConnection, _ acum: Data) {
        c.receive(minimumIncompleteLength: 1, maximumLength: 65536) { [weak self] data, _, fin, err in
            guard let self = self else { return }
            var buf = acum; if let d = data { buf.append(d) }
            if let s = String(data: buf, encoding: .utf8), s.contains("\r\n\r\n") { self.procesar(c, s); return }
            if fin || err != nil || buf.count > 64000 { c.cancel(); return }
            self.leer(c, buf)
        }
    }
    private func responder(_ c: NWConnection, _ codigo: Int, _ tipo: String, _ cuerpo: Data) {
        var h = "HTTP/1.1 \(codigo) OK\r\nContent-Type: \(tipo)\r\nContent-Length: \(cuerpo.count)\r\n"
        h += "Access-Control-Allow-Origin: *\r\nAccess-Control-Allow-Headers: *\r\nAccess-Control-Allow-Methods: GET, OPTIONS\r\nCache-Control: no-cache\r\nConnection: close\r\n\r\n"
        var d = h.data(using: .utf8)!; d.append(cuerpo)
        c.send(content: d, completion: .contentProcessed { _ in c.cancel() })
    }
    private func procesar(_ c: NWConnection, _ pedido: String) {
        let linea = pedido.components(separatedBy: "\r\n").first ?? ""
        let partes = linea.split(separator: " ")
        guard partes.count >= 2 else { c.cancel(); return }
        if partes[0] == "OPTIONS" { responder(c, 204, "text/plain", Data()); return }
        let ruta = String(partes[1])
        guard ruta.hasPrefix("/\(clave)/r?"), let comps = URLComponents(string: "http://x" + ruta) else { responder(c, 404, "text/plain", Data()); return }
        var q: [String: String] = [:]
        for it in comps.queryItems ?? [] { q[it.name] = it.value }
        guard let u = q["u"].flatMap(unb64), let url = URL(string: u) else { responder(c, 400, "text/plain", Data()); return }
        let ref = q["f"].flatMap(unb64), ua = q["a"].flatMap(unb64)
        var req = URLRequest(url: url)
        req.setValue(ua ?? "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1", forHTTPHeaderField: "User-Agent")
        if let r = ref { req.setValue(r, forHTTPHeaderField: "Referer") }
        sesion.dataTask(with: req) { [weak self] data, resp, err in
            guard let self = self else { return }
            guard let data = data, let http = resp as? HTTPURLResponse, http.statusCode < 400 else {
                self.responder(c, 502, "text/plain", Data()); return
            }
            let tipo = http.value(forHTTPHeaderField: "Content-Type") ?? ""
            let base = http.url ?? url
            if data.count < 4_000_000, data.starts(with: "#EXTM3U".data(using: .utf8)!), let txt = String(data: data, encoding: .utf8) {
                let nuevo = self.reescribir(txt, base: base, ref: ref, ua: ua)
                self.responder(c, 200, "application/vnd.apple.mpegurl", nuevo.data(using: .utf8)!)
            } else {
                self.responder(c, 200, tipo.isEmpty ? "video/mp2t" : tipo, data)
            }
        }.resume()
    }
    private func reescribir(_ txt: String, base: URL, ref: String?, ua: String?) -> String {
        func link(_ x: String) -> String {
            guard let abs = URL(string: x, relativeTo: base)?.absoluteString else { return x }
            return ruta(abs, ref: ref, ua: ua)
        }
        let rx = try? NSRegularExpression(pattern: "URI=\"([^\"]+)\"")
        return txt.components(separatedBy: "\n").map { l0 in
            let l = l0.trimmingCharacters(in: CharacterSet(charactersIn: "\r"))
            let t = l.trimmingCharacters(in: .whitespaces)
            if t.isEmpty { return l }
            if t.hasPrefix("#") {
                guard let rx = rx else { return l }
                var out = l
                for m in rx.matches(in: l, range: NSRange(l.startIndex..., in: l)).reversed() {
                    if let r = Range(m.range(at: 1), in: l) { out = out.replacingCharacters(in: r, with: link(String(l[r]))) }
                }
                return out
            }
            return link(t)
        }.joined(separator: "\n")
    }

    // ---------- ayudas ----------
    private func b64(_ s: String) -> String {
        Data(s.utf8).base64EncodedString().replacingOccurrences(of: "+", with: "-").replacingOccurrences(of: "/", with: "_").replacingOccurrences(of: "=", with: "")
    }
    private func unb64(_ s: String) -> String? {
        var t = s.replacingOccurrences(of: "-", with: "+").replacingOccurrences(of: "_", with: "/")
        while t.count % 4 != 0 { t += "=" }
        return Data(base64Encoded: t).flatMap { String(data: $0, encoding: .utf8) }
    }
    func ipWifi() -> String? {
        var res: String?; var ifaddr: UnsafeMutablePointer<ifaddrs>?
        guard getifaddrs(&ifaddr) == 0, let first = ifaddr else { return nil }
        defer { freeifaddrs(ifaddr) }
        for p in sequence(first: first, next: { $0.pointee.ifa_next }) {
            let f = p.pointee
            guard f.ifa_addr.pointee.sa_family == UInt8(AF_INET) else { continue }
            let nombre = String(cString: f.ifa_name)
            guard nombre == "en0" || (res == nil && nombre.hasPrefix("en")) else { continue }
            var host = [CChar](repeating: 0, count: Int(NI_MAXHOST))
            getnameinfo(f.ifa_addr, socklen_t(f.ifa_addr.pointee.sa_len), &host, socklen_t(host.count), nil, 0, NI_NUMERICHOST)
            let ip = String(cString: host)
            if nombre == "en0" { return ip }
            res = ip
        }
        return res
    }
}
