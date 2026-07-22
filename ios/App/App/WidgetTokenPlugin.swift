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
    private let snapshotFileName = "widget-snapshot.json"

    private func sharedDefaults() -> UserDefaults? {
        UserDefaults(suiteName: appGroup)
    }

    private func snapshotFileURL() -> URL? {
        FileManager.default
            .containerURL(forSecurityApplicationGroupIdentifier: appGroup)?
            .appendingPathComponent(snapshotFileName)
    }

    private func reloadWidgets() {
        DispatchQueue.main.async {
            WidgetCenter.shared.reloadAllTimelines()
            WidgetCenter.shared.reloadTimelines(ofKind: "DeepnaTodayWidget")
            WidgetCenter.shared.reloadTimelines(ofKind: "DeepnaCounterWidget")
            WidgetCenter.shared.reloadTimelines(ofKind: "DeepnaFocusWidget")
            WidgetCenter.shared.reloadTimelines(ofKind: "DeepnaMantraWidget")
        }
    }

    @objc func set(_ call: CAPPluginCall) {
        guard let token = call.getString("token"), !token.isEmpty else {
            call.reject("Must provide a token")
            return
        }
        guard let defaults = sharedDefaults() else {
            call.reject("App Group indisponible (group.com.deepna.app)")
            return
        }

        defaults.set(token, forKey: tokenKey)
        if let baseUrl = call.getString("baseUrl")?.trimmingCharacters(in: .whitespacesAndNewlines),
           !baseUrl.isEmpty {
            defaults.set(baseUrl, forKey: baseUrlKey)
        }
        defaults.synchronize()
        reloadWidgets()
        call.resolve()
    }

    @objc func clear(_ call: CAPPluginCall) {
        guard let defaults = sharedDefaults() else {
            call.reject("App Group indisponible (group.com.deepna.app)")
            return
        }
        defaults.removeObject(forKey: tokenKey)
        defaults.removeObject(forKey: baseUrlKey)
        defaults.removeObject(forKey: cacheKey)
        defaults.removeObject(forKey: cacheAtKey)
        defaults.synchronize()
        if let url = snapshotFileURL() {
            try? FileManager.default.removeItem(at: url)
        }
        reloadWidgets()
        call.resolve()
    }

    /// Écrit le JSON snapshot (WebView authentifiée) dans l’App Group puis recharge WidgetKit.
    @objc func setSnapshot(_ call: CAPPluginCall) {
        guard let json = call.getString("json"), !json.isEmpty else {
            call.reject("Must provide json")
            return
        }
        guard let defaults = sharedDefaults() else {
            call.reject("App Group indisponible (group.com.deepna.app)")
            return
        }

        let now = Date().timeIntervalSince1970

        // Fichier App Group = source de vérité (plus fiable que UserDefaults entre process).
        if let url = snapshotFileURL() {
            do {
                try json.write(to: url, atomically: true, encoding: .utf8)
            } catch {
                call.reject("Écriture snapshot fichier impossible: \(error.localizedDescription)")
                return
            }
        }

        defaults.set(json, forKey: cacheKey)
        defaults.set(now, forKey: cacheAtKey)
        defaults.synchronize()
        reloadWidgets()
        call.resolve()
    }

    @objc func reload(_ call: CAPPluginCall) {
        reloadWidgets()
        call.resolve()
    }
}
