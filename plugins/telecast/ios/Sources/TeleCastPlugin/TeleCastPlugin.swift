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
        CAPPluginMethod(name: "cortar", returnType: CAPPluginReturnPromise)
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

    @objc func cortar(_ call: CAPPluginCall) {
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
        b.contentType = "application/x-mpegurl"
        b.streamType = .live
        b.hlsSegmentFormat = .TS
        b.metadata = meta
        let op = GCKMediaLoadOptions()
        op.autoplay = true
        let req = cliente.loadMedia(b.build(), with: op)
        req.delegate = self
        pedidos[ObjectIdentifier(req)] = call
    }

    // ---- respuestas de la tele ----
    public func requestDidComplete(_ request: GCKRequest) {
        pedidos.removeValue(forKey: ObjectIdentifier(request))?.resolve(info())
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
        notifyListeners("sesion", data: info())
    }
    public func sessionManager(_ sessionManager: GCKSessionManager, didFailToStart session: GCKCastSession, withError error: Error) {
        pendiente?.reject("no se pudo conectar"); pendiente = nil
        notifyListeners("sesion", data: info())
    }
}
