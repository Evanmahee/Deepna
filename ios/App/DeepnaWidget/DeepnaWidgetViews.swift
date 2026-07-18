import SwiftUI
import WidgetKit

struct DeepnaEmptyWidgetView: View {
  let failure: WidgetLoadFailure?

  var body: some View {
    VStack(alignment: .leading, spacing: 6) {
      Text("Deepna")
        .font(.headline)
      Text(title)
        .font(.caption.weight(.semibold))
      Text(subtitle)
        .font(.caption2)
        .foregroundStyle(.secondary)
        .fixedSize(horizontal: false, vertical: true)
    }
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
    .containerBackground(for: .widget) {
      Color(.systemBackground)
    }
  }

  private var title: String {
    switch failure {
    case .missingToken, .none:
      return "Connecte Deepna"
    case .badURL:
      return "URL API manquante"
    case .http, .network:
      return "Hors ligne"
    case .decode:
      return "Données invalides"
    }
  }

  private var subtitle: String {
    switch failure {
    case .missingToken, .none:
      return "Paramètres → Widgets → enregistrer le token"
    case .badURL:
      return "Rouvre l’app puis réenregistre le token"
    case .http(let code):
      return "Erreur \(code) — vérifie le serveur"
    case .network:
      return "Lance npm run dev (même machine / IP LAN)"
    case .decode:
      return "Mets à jour l’app et le widget"
    }
  }
}

private struct HabitEmojiCircle: View {
  let emoji: String?

  var body: some View {
    ZStack {
      Circle().fill(Color.white.opacity(0.85))
      Text(emoji ?? "•")
        .font(.system(size: 12))
    }
    .frame(width: 24, height: 24)
  }
}

struct DeepnaTodayWidgetView: View {
  let entry: DeepnaWidgetEntry
  @Environment(\.widgetFamily) private var family

  var body: some View {
    if let snapshot = entry.snapshot {
      let today = snapshot.today(for: family)
      Group {
        switch family {
        case .systemSmall:
          todaySmall(today)
        case .systemMedium:
          todayMedium(today)
        default:
          todayLarge(today)
        }
      }
      .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
      .containerBackground(for: .widget) {
        LinearGradient(
          colors: [Color.white, Color(red: 0.95, green: 0.96, blue: 0.98)],
          startPoint: .topLeading,
          endPoint: .bottomTrailing
        )
      }
    } else {
      DeepnaEmptyWidgetView(failure: entry.failure)
    }
  }

  private func todaySmall(_ today: WidgetSnapshotData.Today) -> some View {
    HStack(spacing: 10) {
      ZStack {
        Circle()
          .stroke(Color(red: 0.82, green: 0.85, blue: 0.91).opacity(0.55), lineWidth: 6)
        Circle()
          .trim(from: 0, to: CGFloat(today.progress_pct) / 100)
          .stroke(Color(red: 0.36, green: 0.55, blue: 0.94), style: StrokeStyle(lineWidth: 6, lineCap: .round))
          .rotationEffect(.degrees(-90))
        Text("\(today.progress_pct)%")
          .font(.system(size: 12, weight: .bold))
      }
      .frame(width: 52, height: 52)

      VStack(alignment: .leading, spacing: 2) {
        Text("Aujourd'hui")
          .font(.subheadline.weight(.semibold))
          .lineLimit(1)
          .minimumScaleFactor(0.85)
        Text("\(today.remaining_count) restante\(today.remaining_count > 1 ? "s" : "")")
          .font(.caption)
          .foregroundStyle(.secondary)
      }
    }
  }

  private func todayMedium(_ today: WidgetSnapshotData.Today) -> some View {
    VStack(alignment: .leading, spacing: 8) {
      HStack(spacing: 12) {
        Text("\(today.progress_pct)% du jour")
          .font(.caption.weight(.semibold))
        Text("\(today.remaining_count) restante\(today.remaining_count > 1 ? "s" : "")")
          .font(.caption)
          .foregroundStyle(.secondary)
      }
      if let next = today.next_habit {
        HStack(spacing: 8) {
          HabitEmojiCircle(emoji: next.emoji)
          VStack(alignment: .leading, spacing: 1) {
            Text(next.name)
              .font(.subheadline.weight(.medium))
              .lineLimit(1)
            if let subtitle = next.subtitle {
              Text(subtitle)
                .font(.caption2)
                .foregroundStyle(.secondary)
                .lineLimit(1)
            }
          }
          Spacer(minLength: 4)
          Text("Valider")
            .font(.caption.weight(.semibold))
            .foregroundStyle(Color(red: 0.15, green: 0.4, blue: 0.95))
        }
        .padding(.horizontal, 10)
        .padding(.vertical, 8)
        .background(Color.white.opacity(0.72), in: RoundedRectangle(cornerRadius: 12))
      } else {
        Text("Journée terminée")
          .font(.subheadline)
          .foregroundStyle(.secondary)
      }
    }
  }

  private func todayLarge(_ today: WidgetSnapshotData.Today) -> some View {
    VStack(alignment: .leading, spacing: 8) {
      let completed = today.completed_count ?? 0
      let total = today.total_count ?? (completed + today.remaining_count)
      Text("\(completed)/\(total) validées")
        .font(.caption.weight(.semibold))
        .foregroundStyle(.secondary)

      let habits = Array((today.priority_habits ?? compactHabits(today)).prefix(3))
      ForEach(Array(habits.enumerated()), id: \.offset) { _, habit in
        HStack(spacing: 8) {
          HabitEmojiCircle(emoji: habit.emoji)
          Text(habit.name)
            .font(.subheadline)
            .lineLimit(1)
          Spacer(minLength: 4)
          Text(habit.completed == true ? "✓" : (habit.subtitle ?? "À faire"))
            .font(.caption)
            .foregroundStyle(.secondary)
        }
      }
      Spacer(minLength: 0)
    }
  }

  private func compactHabits(_ today: WidgetSnapshotData.Today) -> [WidgetSnapshotData.HabitItem] {
    if let next = today.next_habit { return [next] }
    return []
  }
}

struct DeepnaCounterWidgetView: View {
  let entry: DeepnaWidgetEntry
  @Environment(\.widgetFamily) private var family

  var body: some View {
    if let snapshot = entry.snapshot, let counter = snapshot.counter(for: family) {
      VStack(alignment: .leading, spacing: 4) {
        HStack(spacing: 8) {
          HabitEmojiCircle(emoji: counter.emoji)
          Text(counter.name)
            .font(.subheadline.weight(.semibold))
            .lineLimit(1)
        }
        Text(DeepnaWidgetFormat.elapsedBadge(seconds: counter.elapsed_seconds))
          .font(.system(size: family == .systemSmall ? 22 : 26, weight: .bold))
          .monospacedDigit()
        Text("Record : \(DeepnaWidgetFormat.recordLabel(seconds: counter.record_seconds))")
          .font(.caption)
          .foregroundStyle(.secondary)
        if family != .systemSmall {
          Text("J'ai rechuté")
            .font(.caption2.weight(.semibold))
            .foregroundStyle(Color(red: 0.55, green: 0.12, blue: 0.18))
            .padding(.horizontal, 10)
            .padding(.vertical, 5)
            .background(Color.red.opacity(0.12), in: Capsule())
            .padding(.top, 4)
        }
        Spacer(minLength: 0)
      }
      .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
      .containerBackground(for: .widget) {
        LinearGradient(
          colors: [Color.white, Color(red: 0.97, green: 0.95, blue: 0.95)],
          startPoint: .topLeading,
          endPoint: .bottomTrailing
        )
      }
    } else if entry.snapshot != nil {
      VStack(alignment: .leading, spacing: 6) {
        Text("Compteur")
          .font(.headline)
        Text("Aucun compteur")
          .font(.caption.weight(.semibold))
        Text("Crée un compteur dans l’app")
          .font(.caption2)
          .foregroundStyle(.secondary)
      }
      .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
      .containerBackground(for: .widget) {
        Color(.systemBackground)
      }
    } else {
      DeepnaEmptyWidgetView(failure: entry.failure)
    }
  }
}

struct DeepnaFocusWidgetView: View {
  let entry: DeepnaWidgetEntry

  var body: some View {
    if let focus = entry.snapshot?.resolvedFocus {
      VStack(spacing: 6) {
        HabitEmojiCircle(emoji: focus.habit.emoji)
        Text(focus.habit.name)
          .font(.subheadline.weight(.bold))
          .multilineTextAlignment(.center)
          .lineLimit(2)
        Text(focus.remaining_label)
          .font(.caption)
          .foregroundStyle(.secondary)
      }
      .frame(maxWidth: .infinity, maxHeight: .infinity)
      .containerBackground(for: .widget) {
        Color(.systemBackground)
      }
    } else if entry.snapshot != nil {
      DeepnaEmptyWidgetView(failure: nil)
    } else {
      DeepnaEmptyWidgetView(failure: entry.failure)
    }
  }
}

struct DeepnaMantraWidgetView: View {
  let entry: DeepnaWidgetEntry

  var body: some View {
    if let snapshot = entry.snapshot {
      let mantra = snapshot.resolvedMantra
      VStack(alignment: .leading, spacing: 6) {
        Text("“\(mantra.text)”")
          .font(.caption.weight(.medium))
          .foregroundStyle(Color(red: 0.2, green: 0.22, blue: 0.28))
          .fixedSize(horizontal: false, vertical: true)
        if let source = mantra.source, !source.isEmpty {
          Text(source)
            .font(.caption2)
            .foregroundStyle(.secondary)
        }
        Spacer(minLength: 0)
      }
      .padding(2)
      .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
      .containerBackground(for: .widget) {
        LinearGradient(
          colors: [
            Color(red: 0.93, green: 0.94, blue: 0.96),
            Color.white.opacity(0.9),
          ],
          startPoint: .topLeading,
          endPoint: .bottomTrailing
        )
      }
    } else {
      DeepnaEmptyWidgetView(failure: entry.failure)
    }
  }
}
