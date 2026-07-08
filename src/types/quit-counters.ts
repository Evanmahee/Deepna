export type QuitCounterRow = {
  id: string;
  user_id: string;
  name: string;
  icon_emoji: string | null;
  template_id: string | null;
  category: string;
  is_discrete: boolean;
  discrete_label: string | null;
  started_at: string;
  archived: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type QuitCounterPeriodRow = {
  id: string;
  counter_id: string;
  user_id: string;
  started_at: string;
  ended_at: string | null;
  end_reason: "relapse" | "manual" | "archive" | null;
  note: string | null;
  created_at: string;
};

export type QuitCounterWithPeriods = QuitCounterRow & {
  periods: QuitCounterPeriodRow[];
};
