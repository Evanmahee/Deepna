import WidgetKit
import SwiftUI

struct DeepnaWidgetEntry: TimelineEntry {
  let date: Date
  let snapshot: WidgetSnapshotData?
}

struct WidgetSnapshotData: Decodable {
  struct Today: Decodable {
    let progress_pct: Int
    let remaining_count: Int
    let next_habit: HabitItem?
  }

  struct HabitItem: Decodable {
    let name: String
    let subtitle: String?
  }

  struct Counter: Decodable {
    let name: String
    let elapsed_seconds: Int
    let record_seconds: Int
  }

  struct Focus: Decodable {
    let habit: HabitItem
    let remaining_label: String
  }

  struct Mantra: Decodable {
    let text: String
  }

  let today: Today
  let counter: Counter?
  let focus: Focus?
  let mantra: Mantra
}

enum DeepnaWidgetAPI {
  static let appGroup = "group.com.deepna.app"

  static func loadSnapshot() async -> WidgetSnapshotData? {
    guard
      let token = UserDefaults(suiteName: appGroup)?.string(forKey: "widget_api_token"),
      let url = URL(string: "https://YOUR_DOMAIN/api/widget/snapshot")
    else { return nil }

    var request = URLRequest(url: url)
    request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")

    guard
      let (data, response) = try? await URLSession.shared.data(for: request),
      let http = response as? HTTPURLResponse,
      http.statusCode == 200,
      let snapshot = try? JSONDecoder().decode(WidgetSnapshotData.self, from: data)
    else { return nil }

    return snapshot
  }
}

struct DeepnaTodayWidgetView: View {
  let snapshot: WidgetSnapshotData?

  var body: some View {
    if let today = snapshot?.today {
      VStack(alignment: .leading, spacing: 8) {
        Text("Aujourd'hui")
          .font(.headline)
        Text("\(today.progress_pct)% · \(today.remaining_count) restantes")
          .font(.caption)
        if let next = today.next_habit {
          Text(next.name)
            .font(.subheadline.weight(.semibold))
          if let subtitle = next.subtitle {
            Text(subtitle).font(.caption2).foregroundStyle(.secondary)
          }
        }
      }
      .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
      .padding()
    } else {
      Text("Connecte Deepna")
        .font(.caption)
    }
  }
}

struct DeepnaWidget: Widget {
  let kind = "DeepnaTodayWidget"

  var body: some WidgetConfiguration {
    StaticConfiguration(kind: kind, provider: DeepnaWidgetProvider()) { entry in
      DeepnaTodayWidgetView(snapshot: entry.snapshot)
    }
    .configurationDisplayName("Deepna — Aujourd'hui")
    .description("Progression du jour et prochaine habitude.")
    .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
  }
}

struct DeepnaWidgetProvider: TimelineProvider {
  func placeholder(in context: Context) -> DeepnaWidgetEntry {
    DeepnaWidgetEntry(date: .now, snapshot: nil)
  }

  func getSnapshot(in context: Context, completion: @escaping (DeepnaWidgetEntry) -> Void) {
    Task {
      let snapshot = await DeepnaWidgetAPI.loadSnapshot()
      completion(DeepnaWidgetEntry(date: .now, snapshot: snapshot))
    }
  }

  func getTimeline(in context: Context, completion: @escaping (Timeline<DeepnaWidgetEntry>) -> Void) {
    Task {
      let snapshot = await DeepnaWidgetAPI.loadSnapshot()
      let entry = DeepnaWidgetEntry(date: .now, snapshot: snapshot)
      let next = Calendar.current.date(byAdding: .minute, value: 15, to: .now) ?? .now
      completion(Timeline(entries: [entry], policy: .after(next)))
    }
  }
}
