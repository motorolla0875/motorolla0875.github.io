import Foundation
import UIKit
import AVFoundation
import UserNotifications
import Capacitor

// Adhani en iPhone: programa avisos locales con el Azan (iOS deja hasta 30 s de sonido por aviso
// y hasta 64 avisos pendientes) y reproduce el Azan completo dentro de la app.
@objc(AdhaniPlugin)
public class AdhaniPlugin: CAPPlugin, CAPBridgedPlugin, UNUserNotificationCenterDelegate {
    public let identifier = "AdhaniPlugin"
    public let jsName = "Adhani"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "schedule", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "ask", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "estado", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "openSettings", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "play", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stop", returnType: CAPPluginReturnPromise)
    ]

    private let prefix = "adhani-"
    private var player: AVAudioPlayer?

    override public func load() {
        UNUserNotificationCenter.current().delegate = self
        copiarSonidos()
    }

    // Los sonidos de aviso tienen que estar en Library/Sounds para que iOS los encuentre.
    private func copiarSonidos() {
        let fm = FileManager.default
        guard let lib = fm.urls(for: .libraryDirectory, in: .userDomainMask).first else { return }
        let dir = lib.appendingPathComponent("Sounds", isDirectory: true)
        try? fm.createDirectory(at: dir, withIntermediateDirectories: true)
        for name in ["azan-ios", "azan-corto-ios"] {
            guard let src = Bundle.main.url(forResource: name, withExtension: "caf", subdirectory: "public") else { continue }
            let dst = dir.appendingPathComponent(name + ".caf")
            if !fm.fileExists(atPath: dst.path) { try? fm.copyItem(at: src, to: dst) }
        }
    }

    @objc func schedule(_ call: CAPPluginCall) {
        let events = call.getArray("events", JSObject.self) ?? []
        let center = UNUserNotificationCenter.current()
        center.getPendingNotificationRequests { reqs in
            let viejos = reqs.map { $0.identifier }.filter { $0.hasPrefix(self.prefix) }
            center.removePendingNotificationRequests(withIdentifiers: viejos)
            let now = Date().timeIntervalSince1970 * 1000
            var n = 0
            for e in events {
                guard n < 60 else { break }
                let at = (e["at"] as? Double) ?? Double((e["at"] as? Int) ?? 0)
                if at <= now { continue }
                let c = UNMutableNotificationContent()
                c.title = (e["title"] as? String) ?? "Adhani"
                c.body = (e["body"] as? String) ?? ""
                let mode = (e["mode"] as? String) ?? "azan"
                if mode == "azan" {
                    let file = ((e["file"] as? String) ?? "azan.mp3") == "azan-corto.mp3" ? "azan-corto-ios.caf" : "azan-ios.caf"
                    c.sound = UNNotificationSound(named: UNNotificationSoundName(file))
                } else {
                    c.sound = .default
                }
                if #available(iOS 15.0, *) { c.interruptionLevel = .active }
                let date = Date(timeIntervalSince1970: at / 1000)
                let comps = Calendar.current.dateComponents([.year, .month, .day, .hour, .minute, .second], from: date)
                let trig = UNCalendarNotificationTrigger(dateMatching: comps, repeats: false)
                center.add(UNNotificationRequest(identifier: self.prefix + String(Int(at)), content: c, trigger: trig))
                n += 1
            }
            call.resolve(["count": n])
        }
    }

    @objc func ask(_ call: CAPPluginCall) {
        UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound, .badge]) { ok, _ in
            call.resolve(["notif": ok, "exact": true])
        }
    }

    @objc func estado(_ call: CAPPluginCall) {
        UNUserNotificationCenter.current().getNotificationSettings { s in
            call.resolve(["notif": s.authorizationStatus == .authorized || s.authorizationStatus == .provisional, "exact": true])
        }
    }

    @objc func openSettings(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            var s = UIApplication.openSettingsURLString
            if #available(iOS 16.0, *) { s = UIApplication.openNotificationSettingsURLString }
            if let u = URL(string: s) { UIApplication.shared.open(u) }
            call.resolve()
        }
    }

    @objc func play(_ call: CAPPluginCall) {
        let name = (call.getString("file") ?? "azan.mp3").replacingOccurrences(of: ".mp3", with: "")
        guard let url = Bundle.main.url(forResource: name, withExtension: "mp3", subdirectory: "public") else { call.reject("no hay audio"); return }
        DispatchQueue.main.async {
            try? AVAudioSession.sharedInstance().setCategory(.playback)
            try? AVAudioSession.sharedInstance().setActive(true)
            self.player = try? AVAudioPlayer(contentsOf: url)
            self.player?.play()
            call.resolve()
        }
    }

    @objc func stop(_ call: CAPPluginCall) {
        DispatchQueue.main.async { self.player?.stop(); self.player = nil; call.resolve() }
    }

    // Si la app está abierta cuando llega la hora, igual se muestra el aviso y suena.
    public func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification,
                                       withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void) {
        completionHandler([.banner, .sound, .list])
    }
}
