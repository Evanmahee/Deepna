import Foundation
import Capacitor
import WidgetKit

@objc(WidgetTokenPlugin)
public class WidgetTokenPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "WidgetTokenPlugin"
    public let jsName = "WidgetToken"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "set", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "clear", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "reload", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setSnapshot", returnType: CAPPluginReturnPromise)
    ]

    private let appGroup = "group.com.deepna.app"
    private let tokenKey = "widget_api_token"
    private let baseUrlKey = "widget_api_base_url"
    private let cacheKey = "widget_snapshot_cache_json"
    private let cacheAtKey = "widget_snapshot_cache_at"

    @objc func set(_ call: CAPPluginCall) {
        guard let token = call.getString("token"), !token.isEmpty else {
            call.reject("Must provide a token")
            return
        }
        guard let defaults = UserDefaults(suiteName: appGroup) else {
            call.reject("App Group indisponible (group.com.deepna.app)")
            return
        }

        defaults.set(token, forKey: tokenKey)
        if let baseUrl = call.getString("baseUrl")?.trimmingCharacters(in: .whitespacesAndNewlines),
           !baseUrl.isEmpty {
            defaults.set(baseUrl, forKey: baseUrlKey)
        }
        defaults.synchronize()

        WidgetCenter.shared.reloadAllTimelines()
        call.resolve()
    }

    @objc func clear(_ call: CAPPluginCall) {
        guard let defaults = UserDefaults(suiteName: appGroup) else {
            call.reject("App Group indisponible (group.com.deepna.app)")
            return
        }
        defaults.removeObject(forKey: tokenKey)
        defaults.removeObject(forKey: baseUrlKey)
        defaults.synchronize()
        WidgetCenter.shared.reloadAllTimelines()
        call.resolve()
    }

    /// Écrit le JSON snapshot (depuis la WebView authentifiée) pour un refresh immédiat.
    @objc func setSnapshot(_ call: CAPPluginCall) {
        guard let json = call.getString("json"), !json.isEmpty else {
            call.reject("Must provide json")
            return
        }
        guard let defaults = UserDefaults(suiteName: appGroup) else {
            call.reject("App Group indisponible (group.com.deepna.app)")
            return
        }
        defaults.set(json, forKey: cacheKey)
        defaults.set(Date().timeIntervalSince1970, forKey: cacheAtKey)
        defaults.synchronize()
        WidgetCenter.shared.reloadAllTimelines()
        call.resolve()
    }

    @objc func reload(_ call: CAPPluginCall) {
        WidgetCenter.shared.reloadAllTimelines()
        call.resolve()
    }
}
