import Foundation
import UIKit
import GameKit
import Capacitor

// Game Center con la misma interfaz que el plugin PlayGames de Android:
// check, signIn, unlockAchievement, submitScore, showAchievements, showLeaderboard.
@objc(PlayGamesPlugin)
public class PlayGamesPlugin: CAPPlugin, CAPBridgedPlugin, GKGameCenterControllerDelegate {
    public let identifier = "PlayGamesPlugin"
    public let jsName = "PlayGames"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "check", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "signIn", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "unlockAchievement", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "submitScore", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "showAchievements", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "showLeaderboard", returnType: CAPPluginReturnPromise)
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

    // espera a que termine el inicio automático (máx. ~4 s) y responde
    @objc func check(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if GKLocalPlayer.local.isAuthenticated || self.finished { call.resolve(["signedIn": GKLocalPlayer.local.isAuthenticated]); return }
            DispatchQueue.main.asyncAfter(deadline: .now() + 4) { call.resolve(["signedIn": GKLocalPlayer.local.isAuthenticated]) }
        }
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

    @objc func submitScore(_ call: CAPPluginCall) {
        guard let id = call.getString("id"), GKLocalPlayer.local.isAuthenticated else { call.resolve(["ok": false]); return }
        let score = call.getInt("score") ?? 0
        GKLeaderboard.submitScore(score, context: 0, player: GKLocalPlayer.local, leaderboardIDs: [id]) { err in
            call.resolve(["ok": err == nil])
        }
    }

    private func show(_ vc: GKGameCenterViewController, _ call: CAPPluginCall) {
        vc.gameCenterDelegate = self
        self.present(vc)
        call.resolve(["shown": true])
    }

    @objc func showAchievements(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard GKLocalPlayer.local.isAuthenticated else { call.resolve(["shown": false]); return }
            self.show(GKGameCenterViewController(state: .achievements), call)
        }
    }

    @objc func showLeaderboard(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard GKLocalPlayer.local.isAuthenticated else { call.resolve(["shown": false]); return }
            if let id = call.getString("id") {
                self.show(GKGameCenterViewController(leaderboardID: id, playerScope: .global, timeScope: .allTime), call)
            } else {
                self.show(GKGameCenterViewController(state: .leaderboards), call)
            }
        }
    }

    public func gameCenterViewControllerDidFinish(_ gameCenterViewController: GKGameCenterViewController) {
        gameCenterViewController.dismiss(animated: true)
    }
}
