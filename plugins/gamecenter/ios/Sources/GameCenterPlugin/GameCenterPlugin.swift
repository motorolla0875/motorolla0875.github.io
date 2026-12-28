import Foundation
import UIKit
import GameKit
import Capacitor

// Game Center: entra solo al abrir la app; logros, rankings y sus pantallas.
@objc(GameCenterPlugin)
public class GameCenterPlugin: CAPPlugin, CAPBridgedPlugin, GKGameCenterControllerDelegate {
    public let identifier = "GameCenterPlugin"
    public let jsName = "GameCenter"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "check", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "signIn", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "unlockAchievement", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "showAchievements", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "submitScore", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "showLeaderboard", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getPlayer", returnType: CAPPluginReturnPromise)
    ]

    private var loginVC: UIViewController?
    private var finished = false
    private var waiting: [CAPPluginCall] = []

    override public func load() {
        DispatchQueue.main.async { self.authenticate() }
    }

    private func authenticate() {
        GKLocalPlayer.local.authenticateHandler = { [weak self] vc, _ in
            guard let self = self else { return }
            DispatchQueue.main.async {
                if let vc = vc {
                    self.loginVC = vc
                    if !self.waiting.isEmpty { self.present(vc) }
                    return
                }
                self.loginVC = nil
                self.finished = true
                let ok = GKLocalPlayer.local.isAuthenticated
                let calls = self.waiting; self.waiting = []
                calls.forEach { $0.resolve(["signedIn": ok]) }
            }
        }
    }

    private func present(_ vc: UIViewController) {
        guard let root = self.bridge?.viewController else { return }
        var top = root
        while let p = top.presentedViewController { top = p }
        top.present(vc, animated: true)
    }

    @objc func check(_ call: CAPPluginCall) {
        call.resolve(["signedIn": GKLocalPlayer.local.isAuthenticated])
    }

    @objc func signIn(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if GKLocalPlayer.local.isAuthenticated { call.resolve(["signedIn": true]); return }
            if let vc = self.loginVC {
                self.waiting.append(call)
                self.present(vc)
                return
            }
            if !self.finished { self.waiting.append(call); return }
            call.resolve(["signedIn": false])
        }
    }

    @objc func unlockAchievement(_ call: CAPPluginCall) {
        guard let id = call.getString("id"), GKLocalPlayer.local.isAuthenticated else { call.resolve(["ok": false]); return }
        let a = GKAchievement(identifier: id)
        a.percentComplete = 100
        a.showsCompletionBanner = true
        GKAchievement.report([a]) { err in call.resolve(["ok": err == nil]) }
    }

    @objc func showAchievements(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard GKLocalPlayer.local.isAuthenticated else { call.resolve(["shown": false]); return }
            let vc = GKGameCenterViewController(state: .achievements)
            vc.gameCenterDelegate = self
            self.present(vc)
            call.resolve(["shown": true])
        }
    }

    // rankings (marcadores): subir puntaje y ver la pantalla de rankings
    @objc func submitScore(_ call: CAPPluginCall) {
        guard let id = call.getString("id"), GKLocalPlayer.local.isAuthenticated else { call.resolve(["ok": false]); return }
        let score = call.getInt("score") ?? 0
        GKLeaderboard.submitScore(score, context: 0, player: GKLocalPlayer.local, leaderboardIDs: [id]) { err in
            call.resolve(["ok": err == nil])
        }
    }

    // id y nombre del jugador de Game Center (para el ranking propio del juego)
    @objc func getPlayer(_ call: CAPPluginCall) {
        let p = GKLocalPlayer.local
        guard p.isAuthenticated else { call.resolve([:]); return }
        call.resolve(["id": p.gamePlayerID, "name": p.displayName])
    }

    @objc func showLeaderboard(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard GKLocalPlayer.local.isAuthenticated else { call.resolve(["shown": false]); return }
            let vc = GKGameCenterViewController(state: .leaderboards)
            vc.gameCenterDelegate = self
            self.present(vc)
            call.resolve(["shown": true])
        }
    }

    public func gameCenterViewControllerDidFinish(_ gameCenterViewController: GKGameCenterViewController) {
        gameCenterViewController.dismiss(animated: true)
    }
}
