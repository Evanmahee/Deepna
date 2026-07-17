export type WidgetHabitItem = {
  id: string;
  name: string;
  emoji: string;
  completed: boolean;
  progress_pct: number;
  subtitle: string | null;
  deep_link: string;
};

export type WidgetTodayPayload = {
  date: string;
  progress_pct: number;
  completed_count: number;
  total_count: number;
  remaining_count: number;
  next_habit: WidgetHabitItem | null;
  priority_habits: WidgetHabitItem[];
};

export type WidgetCounterPayload = {
  id: string;
  name: string;
  emoji: string;
  discrete: boolean;
  started_at: string | null;
  elapsed_seconds: number;
  record_seconds: number;
  relapse_count: number;
  deep_link: string;
};

export type WidgetFocusPayload = {
  habit: WidgetHabitItem;
  remaining_label: string;
};

export type WidgetMantraPayload = {
  text: string;
  source: string | null;
  is_custom: boolean;
};

export type WidgetFamily = "today" | "counter" | "focus" | "mantra";
export type WidgetSize = "small" | "medium" | "large";
export type WidgetSourceKind = "auto" | "habit" | "group" | "counter" | "team_share";

export type WidgetSlotKey =
  | "today_small"
  | "today_medium"
  | "today_large"
  | "counter_small"
  | "counter_medium"
  | "counter_large"
  | "focus_small"
  | "mantra_small";

export type WidgetSlotConfig = {
  source_kind: WidgetSourceKind;
  source_id: string | null;
};

export type WidgetPrefsConfigs = Partial<Record<WidgetSlotKey, WidgetSlotConfig>>;

export type WidgetPrefsPayload = {
  focus_habit_id: string | null;
  counter_widget_id: string | null;
  configs: WidgetPrefsConfigs;
};

export type WidgetChoiceItem = {
  id: string;
  name: string;
  emoji: string;
  subtitle?: string | null;
};

export type WidgetSnapshotMeta = {
  habit_options: WidgetChoiceItem[];
  counter_options: WidgetChoiceItem[];
  group_options: WidgetChoiceItem[];
  team_share_options: WidgetChoiceItem[];
};

export type WidgetSlotPreview = {
  today?: WidgetTodayPayload;
  counter?: WidgetCounterPayload | null;
  focus?: WidgetFocusPayload | null;
  mantra?: WidgetMantraPayload;
  config: WidgetSlotConfig;
};

export type WidgetSnapshot = {
  generated_at: string;
  today: WidgetTodayPayload;
  counter: WidgetCounterPayload | null;
  focus: WidgetFocusPayload | null;
  mantra: WidgetMantraPayload;
  prefs: WidgetPrefsPayload;
  meta?: WidgetSnapshotMeta;
  slots?: Partial<Record<WidgetSlotKey, WidgetSlotPreview>>;
  migration_required?: boolean;
};

export type WidgetTokenRow = {
  id: string;
  label: string;
  device_platform: "ios" | "android" | "unknown";
  last_used_at: string | null;
  expires_at: string | null;
  created_at: string;
};
