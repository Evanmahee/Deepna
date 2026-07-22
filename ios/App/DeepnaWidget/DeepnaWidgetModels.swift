import Foundation
import WidgetKit

enum WidgetLoadFailure: Equatable {
  case missingToken
  case badURL
  case http(Int)
  case network
  case decode
}

struct DeepnaWidgetEntry: TimelineEntry {
  let date: Date
  let snapshot: WidgetSnapshotData?
  let failure: WidgetLoadFailure?

  static func empty(failure: WidgetLoadFailure?) -> DeepnaWidgetEntry {
    DeepnaWidgetEntry(date: .now, snapshot: nil, failure: failure)
  }
}

struct WidgetSnapshotData: Decodable {
  struct Today: Decodable {
    let progress_pct: Int
    let completed_count: Int?
    let total_count: Int?
    let remaining_count: Int
    let next_habit: HabitItem?
    let priority_habits: [HabitItem]?
  }

  struct HabitItem: Decodable {
    let id: String?
    let name: String
    let emoji: String?
    let completed: Bool?
    let subtitle: String?
  }

  struct Counter: Decodable {
    let id: String?
    let name: String
    let emoji: String?
    let elapsed_seconds: Int
    let record_seconds: Int
  }

  struct Focus: Decodable {
    let habit: HabitItem
    let remaining_label: String
  }

  struct Mantra: Decodable {
    let text: String
    let source: String?
  }

  struct SlotPreview: Decodable {
    let today: Today?
    let counter: Counter?
    let focus: Focus?
    let mantra: Mantra?
  }

  struct Slots: Decodable {
    let today_small: SlotPreview?
    let today_medium: SlotPreview?
    let today_large: SlotPreview?
    let counter_small: SlotPreview?
    let counter_medium: SlotPreview?
    let counter_large: SlotPreview?
    let focus_small: SlotPreview?
    let mantra_small: SlotPreview?
  }

  let today: Today
  let counter: Counter?
  let focus: Focus?
  let mantra: Mantra
  let slots: Slots?

  func today(for family: WidgetFamily) -> Today {
    switch family {
    case .systemSmall:
      return slots?.today_small?.today ?? today
    case .systemMedium:
      return slots?.today_medium?.today ?? today
    default:
      return slots?.today_large?.today ?? today
    }
  }

  func counter(for family: WidgetFamily) -> Counter? {
    switch family {
    case .systemSmall:
      return slots?.counter_small?.counter ?? counter
    case .systemMedium:
      return slots?.counter_medium?.counter ?? counter
    default:
      return slots?.counter_large?.counter ?? counter
    }
  }

  var resolvedFocus: Focus? {
    slots?.focus_small?.focus ?? focus
  }

  var resolvedMantra: Mantra {
    slots?.mantra_small?.mantra ?? mantra
  }
}

enum DeepnaWidgetFormat {
  static func elapsedBadge(seconds: Int) -> String {
    let total = max(0, seconds)
    let days = total / 86400
    let hours = (total % 86400) / 3600
    let minutes = (total % 3600) / 60
    let secs = total % 60
    if days > 0 { return "\(days)j \(hours)h" }
    if hours > 0 {
      return "\(hours)h\(String(format: "%02d", minutes))m"
    }
    if minutes > 0 { return "\(minutes)m \(secs)s" }
    return "\(secs)s"
  }

  static func recordLabel(seconds: Int) -> String {
    let total = max(0, seconds)
    let days = total / 86400
    let hours = (total % 86400) / 3600
    if days > 0 { return "\(days)j \(hours)h" }
    if hours > 0 { return "\(hours) h" }
    let minutes = (total % 3600) / 60
    return "\(minutes) min"
  }
}

enum DeepnaWidgetAPI {
  static let appGroup = "group.com.deepna.app"
  static let tokenKey = "widget_api_token"
  static let baseUrlKey = "widget_api_base_url"
  static let cacheKey = "widget_snapshot_cache_json"
  static let cacheAtKey = "widget_snapshot_cache_at"
  static let snapshotFileName = "widget-snapshot.json"
  static let preferencesPrefixedKey = "group.com.deepna.app.widget_api_token"
  /// Cache poussé par l’app après une validation → priorité courte sur le réseau.
  static let freshCacheMaxAge: TimeInterval = 45

  static func sharedDefaults() -> UserDefaults? {
    UserDefaults(suiteName: appGroup)
  }

  static func snapshotFileURL() -> URL? {
    FileManager.default
      .containerURL(forSecurityApplicationGroupIdentifier: appGroup)?
      .appendingPathComponent(snapshotFileName)
  }

  static func readToken() -> String? {
    let suite = sharedDefaults()
    if let token = suite?.string(forKey: tokenKey)?.trimmingCharacters(in: .whitespacesAndNewlines),
       !token.isEmpty {
      return token
    }
    if let token = suite?.string(forKey: preferencesPrefixedKey)?.trimmingCharacters(in: .whitespacesAndNewlines),
       !token.isEmpty {
      return token
    }
    return nil
  }

  static func readBaseURL() -> URL? {
    let suite = sharedDefaults()
    let raw = suite?.string(forKey: baseUrlKey)?
      .trimmingCharacters(in: .whitespacesAndNewlines)
    let candidates = [
      raw,
      "http://127.0.0.1:3000",
      "http://localhost:3000",
    ].compactMap { $0 }.filter { !$0.isEmpty }

    for candidate in candidates {
      var normalized = candidate
      if normalized.hasSuffix("/") {
        normalized.removeLast()
      }
      if normalized.contains("://localhost") {
        normalized = normalized.replacingOccurrences(of: "://localhost", with: "://127.0.0.1")
      }
      if let url = URL(string: "\(normalized)/api/widget/snapshot") {
        return url
      }
    }
    return nil
  }

  static func cacheAge() -> TimeInterval? {
    // mtime du fichier si dispo, sinon UserDefaults
    if let url = snapshotFileURL(),
       let attrs = try? FileManager.default.attributesOfItem(atPath: url.path),
       let modified = attrs[.modificationDate] as? Date {
      return Date().timeIntervalSince(modified)
    }
    guard let at = sharedDefaults()?.object(forKey: cacheAtKey) as? Double else {
      return nil
    }
    return Date().timeIntervalSince1970 - at
  }

  static func readCachedSnapshot() -> WidgetSnapshotData? {
    if let url = snapshotFileURL(),
       let data = try? Data(contentsOf: url),
       let snapshot = try? JSONDecoder().decode(WidgetSnapshotData.self, from: data) {
      return snapshot
    }
    guard
      let json = sharedDefaults()?.string(forKey: cacheKey),
      let data = json.data(using: .utf8),
      let snapshot = try? JSONDecoder().decode(WidgetSnapshotData.self, from: data)
    else { return nil }
    return snapshot
  }

  static func writeCachedSnapshot(_ data: Data) {
    guard let json = String(data: data, encoding: .utf8) else { return }
    if let url = snapshotFileURL() {
      try? json.write(to: url, atomically: true, encoding: .utf8)
    }
    let defaults = sharedDefaults()
    defaults?.set(json, forKey: cacheKey)
    defaults?.set(Date().timeIntervalSince1970, forKey: cacheAtKey)
  }

  static func loadSnapshot() async -> (WidgetSnapshotData?, WidgetLoadFailure?) {
    if let age = cacheAge(), age >= 0, age < freshCacheMaxAge,
       let cached = readCachedSnapshot() {
      return (cached, nil)
    }

    guard let token = readToken() else {
      if let cached = readCachedSnapshot() {
        return (cached, nil)
      }
      return (nil, .missingToken)
    }
    guard let url = readBaseURL() else {
      return (nil, .badURL)
    }

    var request = URLRequest(url: url)
    request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
    request.setValue("application/json", forHTTPHeaderField: "Accept")
    request.cachePolicy = .reloadIgnoringLocalCacheData
    request.timeoutInterval = 20

    do {
      let (data, response) = try await URLSession.shared.data(for: request)
      guard let http = response as? HTTPURLResponse else {
        return (readCachedSnapshot(), .network)
      }
      guard http.statusCode == 200 else {
        if let cached = readCachedSnapshot() {
          return (cached, nil)
        }
        return (nil, .http(http.statusCode))
      }
      do {
        let snapshot = try JSONDecoder().decode(WidgetSnapshotData.self, from: data)
        writeCachedSnapshot(data)
        return (snapshot, nil)
      } catch {
        return (readCachedSnapshot(), .decode)
      }
    } catch {
      if let cached = readCachedSnapshot() {
        return (cached, nil)
      }
      return (nil, .network)
    }
  }
}

struct DeepnaWidgetProvider: TimelineProvider {
  func placeholder(in context: Context) -> DeepnaWidgetEntry {
    if let cached = DeepnaWidgetAPI.readCachedSnapshot() {
      return DeepnaWidgetEntry(date: .now, snapshot: cached, failure: nil)
    }
    return .empty(failure: nil)
  }

  func getSnapshot(in context: Context, completion: @escaping (DeepnaWidgetEntry) -> Void) {
    Task {
      let (snapshot, failure) = await DeepnaWidgetAPI.loadSnapshot()
      completion(DeepnaWidgetEntry(date: .now, snapshot: snapshot, failure: failure))
    }
  }

  func getTimeline(in context: Context, completion: @escaping (Timeline<DeepnaWidgetEntry>) -> Void) {
    Task {
      let (snapshot, failure) = await DeepnaWidgetAPI.loadSnapshot()
      let entry = DeepnaWidgetEntry(date: .now, snapshot: snapshot, failure: failure)
      let minutes = failure == nil ? 15 : 5
      let next = Calendar.current.date(byAdding: .minute, value: minutes, to: .now) ?? .now
      completion(Timeline(entries: [entry], policy: .after(next)))
    }
  }
}
