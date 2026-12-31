import Foundation
import UIKit
import Capacitor
import GoogleCast

// Chromecast para Mi Tele: elegir la tele, mandar un canal en vivo (cambiar de canal) y cortar.
@objc(TeleCastPlugin)
public class TeleCastPlugin: CAPPlugin, CAPBridgedPlugin, GCKSessionManagerListener, GCKRequestDelegate {
    public let identifier = "TeleCastPlugin"
    public let jsName = "TeleCast"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "estado", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "elegir", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "cargar", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "cortar", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "relevo", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "subir", returnType: CAPPluginReturnPromise)
    ]

    private var listo = false
    private var pendiente: CAPPluginCall?          // canal a mandar cuando se conecte la tele
    private var pedidos: [ObjectIdentifier: CAPPluginCall] = [:]

    override public func load() {
        DispatchQueue.main.async { self.preparar() }
    }

    private func preparar() {
        if listo { return }
        let criterio = GCKDiscoveryCriteria(applicationID: kGCKDefaultMediaReceiverApplicationID)
        let opciones = GCKCastOptions(discoveryCriteria: criterio)
        opciones.physicalVolumeButtonsWillControlDeviceVolume = true
        opciones.stopReceiverApplicationWhenEndingSession = true
        GCKCastContext.setSharedInstanceWith(opciones)
        GCKCastContext.sharedInstance().sessionManager.add(self)
        GCKCastContext.sharedInstance().discoveryManager.startDiscovery()
        listo = true
    }

    private var sesion: GCKCastSession? { GCKCastContext.sharedInstance().sessionManager.currentCastSession }

    private func info() -> [String: Any] {
        if let s = sesion { return ["conectado": true, "nombre": s.device.friendlyName ?? "tu tele"] }
        return ["conectado": false, "nombre": ""]
    }

    @objc func estado(_ call: CAPPluginCall) {
        DispatchQueue.main.async { self.preparar(); call.resolve(self.info()) }
    }

    @objc func elegir(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.preparar()
            GCKCastContext.sharedInstance().presentCastDialog()
            call.resolve(self.info())
        }
    }

    @objc func cargar(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.preparar()
            if self.sesion == nil {
                self.pendiente?.reject("cancel")
                self.pendiente = call
                GCKCastContext.sharedInstance().presentCastDialog()
                return
            }
            self.mandar(call)
        }
    }

    // link del pasador local (el celular le pasa la señal al Chromecast por el wifi)
    @objc func relevo(_ call: CAPPluginCall) {
        guard let u = call.getString("url") else { call.reject("sin url"); return }
        DispatchQueue.global().async {
            if let l = Relevo.shared.link(u, ref: call.getString("ref"), ua: call.getString("ua")) { call.resolve(["url": l]) }
            else { call.reject("sin wifi") }
        }
    }

    // el celular baja el canal y lo sube a dmith.app para el Chromecast (link https)
    @objc func subir(_ call: CAPPluginCall) {
        guard let u = call.getString("url") else { call.reject("sin url"); return }
        Subida.shared.arrancar(fuente: u, ref: call.getString("ref"), ua: call.getString("ua")) { link in
            if let l = link { call.resolve(["url": l]) } else { call.reject("no se pudo subir esta señal") }
        }
    }

    @objc func cortar(_ call: CAPPluginCall) {
        Subida.shared.parar()
        Relevo.shared.dormir()
        DispatchQueue.main.async {
            GCKCastContext.sharedInstance().sessionManager.endSessionAndStopCasting(true)
            call.resolve()
        }
    }

    private func mandar(_ call: CAPPluginCall) {
        guard let s = sesion, let cliente = s.remoteMediaClient,
              let texto = call.getString("url"), let url = URL(string: texto) else {
            call.reject("sin tele"); return
        }
        let meta = GCKMediaMetadata(metadataType: .generic)
        meta.setString(call.getString("titulo") ?? "Mi Tele", forKey: kGCKMetadataKeyTitle)
        meta.setString(call.getString("sub") ?? "En vivo", forKey: kGCKMetadataKeySubtitle)
        if let im = call.getString("imagen"), let iu = URL(string: im) {
            meta.addImage(GCKImage(url: iu, width: 480, height: 270))
        }
        let b = GCKMediaInformationBuilder(contentURL: url)
        let tipo = call.getString("tipo") ?? ""
        if tipo.hasPrefix("audio") {          // radio en vivo (mp3 / aac)
            b.contentType = tipo
        } else {                               // canal de tele (HLS)
            b.contentType = "application/x-mpegurl"
            b.hlsSegmentFormat = .TS
        }
        b.streamType = .live
        b.metadata = meta
        let op = GCKMediaLoadOptions()
        op.autoplay = true
        let req = cliente.loadMedia(b.build(), with: op)
        req.delegate = self
        pedidos[ObjectIdentifier(req)] = call
    }

    // ---- respuestas de la tele ----
    public func requestDidComplete(_ request: GCKRequest) {
        guard let call = pedidos.removeValue(forKey: ObjectIdentifier(request)) else { return }
        verificar(call, 0)
    }
    // Esperar a que la tele de verdad muestre el canal (si queda en azul, avisar para probar otra señal)
    private func verificar(_ call: CAPPluginCall, _ vueltas: Int) {
        let st = sesion?.remoteMediaClient?.mediaStatus
        if let st = st {
            if st.playerState == .playing || st.playerState == .paused { call.resolve(info()); return }
            if st.playerState == .idle && st.idleReason == .error { call.reject("la tele no pudo abrir esta señal"); return }
        }
        if vueltas >= 40 { call.reject("la tele no arrancó"); return }   // 20 segundos
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) { self.verificar(call, vueltas + 1) }
    }
    public func request(_ request: GCKRequest, didFailWithError error: GCKError) {
        pedidos.removeValue(forKey: ObjectIdentifier(request))?.reject(error.localizedDescription)
    }
    public func request(_ request: GCKRequest, didAbortWith abortReason: GCKRequestAbortReason) {
        pedidos.removeValue(forKey: ObjectIdentifier(request))?.reject("cortado")
    }

    // ---- conexión con la tele ----
    public func sessionManager(_ sessionManager: GCKSessionManager, didStart session: GCKCastSession) {
        notifyListeners("sesion", data: info())
        if let p = pendiente { pendiente = nil; mandar(p) }
    }
    public func sessionManager(_ sessionManager: GCKSessionManager, didResumeCastSession session: GCKCastSession) {
        notifyListeners("sesion", data: info())
    }
    public func sessionManager(_ sessionManager: GCKSessionManager, didEnd session: GCKCastSession, withError error: Error?) {
        Subida.shared.parar()
        Relevo.shared.dormir()
        notifyListeners("sesion", data: info())
    }
    public func sessionManager(_ sessionManager: GCKSessionManager, didFailToStart session: GCKCastSession, withError error: Error) {
        pendiente?.reject("no se pudo conectar"); pendiente = nil
        notifyListeners("sesion", data: info())
    }
}
