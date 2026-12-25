import Foundation
import StoreKit
import Capacitor

// Compra única (no consumible) con StoreKit 2, misma interfaz que el plugin Billing de Android:
// setup({id}) (en Android se llama init) -> {price, owned}, buy({id}) -> {owned}, restore({id}) -> {owned}
@objc(BillingPlugin)
public class BillingPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "BillingPlugin"
    public let jsName = "Billing"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "setup", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "buy", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restore", returnType: CAPPluginReturnPromise)
    ]

    private var updates: Task<Void, Never>?

    override public func load() {
        // compras que llegan fuera del flujo normal (aprobación familiar, etc.)
        updates = Task.detached {
            for await result in Transaction.updates {
                if case .verified(let t) = result { await t.finish() }
            }
        }
    }

    deinit { updates?.cancel() }

    private func owns(_ id: String) async -> Bool {
        if let r = await Transaction.currentEntitlement(for: id), case .verified(let t) = r, t.revocationDate == nil { return true }
        return false
    }

    @objc func setup(_ call: CAPPluginCall) {
        let id = call.getString("id") ?? ""
        Task {
            var price = ""
            if let p = try? await Product.products(for: [id]).first { price = p.displayPrice }
            let owned = await owns(id)
            call.resolve(["price": price, "owned": owned])
        }
    }

    @objc func buy(_ call: CAPPluginCall) {
        let id = call.getString("id") ?? ""
        Task {
            do {
                guard let p = try await Product.products(for: [id]).first else { call.resolve(["owned": false]); return }
                let r = try await p.purchase()
                switch r {
                case .success(let v):
                    if case .verified(let t) = v { await t.finish(); call.resolve(["owned": true]) }
                    else { call.resolve(["owned": false]) }
                default:
                    call.resolve(["owned": await owns(id)])
                }
            } catch {
                call.resolve(["owned": false])
            }
        }
    }

    @objc func restore(_ call: CAPPluginCall) {
        let id = call.getString("id") ?? ""
        Task {
            try? await AppStore.sync()
            call.resolve(["owned": await owns(id)])
        }
    }
}
