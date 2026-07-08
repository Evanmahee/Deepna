"use client";

import { useEffect, useState } from "react";
import {
  HABIT_SORT_PREFS_EVENT,
  readHabitSortPrefs,
  type HabitSortPrefs,
} from "@/lib/habit-sort-prefs";

export function useHabitSortPrefs(): HabitSortPrefs {
  const [prefs, setPrefs] = useState<HabitSortPrefs>(() => readHabitSortPrefs());

  useEffect(() => {
    const refresh = () => setPrefs(readHabitSortPrefs());
    window.addEventListener(HABIT_SORT_PREFS_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(HABIT_SORT_PREFS_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  return prefs;
}
