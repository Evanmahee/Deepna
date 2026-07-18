import WidgetKit
import SwiftUI

struct DeepnaTodayWidget: Widget {
  let kind = "DeepnaTodayWidget"

  var body: some WidgetConfiguration {
    StaticConfiguration(kind: kind, provider: DeepnaWidgetProvider()) { entry in
      DeepnaTodayWidgetView(entry: entry)
    }
    .configurationDisplayName("Deepna — Aujourd'hui")
    .description("Progression du jour et prochaines habitudes.")
    .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
  }
}

struct DeepnaCounterWidget: Widget {
  let kind = "DeepnaCounterWidget"

  var body: some WidgetConfiguration {
    StaticConfiguration(kind: kind, provider: DeepnaWidgetProvider()) { entry in
      DeepnaCounterWidgetView(entry: entry)
    }
    .configurationDisplayName("Deepna — Compteur")
    .description("Temps écoulé depuis le dernier écart.")
    .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
  }
}

struct DeepnaFocusWidget: Widget {
  let kind = "DeepnaFocusWidget"

  var body: some WidgetConfiguration {
    StaticConfiguration(kind: kind, provider: DeepnaWidgetProvider()) { entry in
      DeepnaFocusWidgetView(entry: entry)
    }
    .configurationDisplayName("Deepna — Focus")
    .description("Habitude focus et temps restant.")
    .supportedFamilies([.systemSmall])
  }
}

struct DeepnaMantraWidget: Widget {
  let kind = "DeepnaMantraWidget"

  var body: some WidgetConfiguration {
    StaticConfiguration(kind: kind, provider: DeepnaWidgetProvider()) { entry in
      DeepnaMantraWidgetView(entry: entry)
    }
    .configurationDisplayName("Deepna — Mantra")
    .description("Mantra du jour.")
    .supportedFamilies([.systemSmall])
  }
}

/// Alias historique (ancien kind unique dans la galerie).
typealias DeepnaWidget = DeepnaTodayWidget
