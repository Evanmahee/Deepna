"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { TodayAddMenu } from "@/components/today/TodayAddMenu";
import { CreateGoalModal } from "@/components/goals/CreateGoalModal";

type HeaderActionsProps = {
  showSearch?: boolean;
  onSearchClick?: () => void;
  habitInitialView?: "templates" | "custom";
  addButtonClassName?: string;
};

export function HeaderActions({
  showSearch = true,
  onSearchClick,
  habitInitialView = "templates",
  addButtonClassName = "glass-primary flex h-11 w-11 items-center justify-center rounded-full text-2xl font-light leading-none transition-transform active:scale-95",
}: HeaderActionsProps) {
  const pathname = usePathname();
  const isProfile =
    pathname === "/profile" ||
    pathname === "/identity" ||
    pathname === "/goals" ||
    pathname.startsWith("/profile/");

  const [addOpen, setAddOpen] = useState(false);
  const [goalOpen, setGoalOpen] = useState(false);
  const usesHeaderPrimaryPlus = addButtonClassName.includes(
    "app-page-header__btn--primary",
  );

  function onAdd() {
    if (isProfile) {
      setGoalOpen(true);
    } else {
      setAddOpen(true);
    }
  }

  return (
    <>
      <div className="relative z-10 flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onAdd}
          className={addButtonClassName}
          aria-label={isProfile ? "Ajouter un objectif" : "Ajouter"}
        >
          {usesHeaderPrimaryPlus ? null : "+"}
        </button>
        {showSearch ? (
          <button
            type="button"
            onClick={onSearchClick}
            className="glass-pill flex h-11 w-11 items-center justify-center rounded-full text-neutral-300 transition-colors hover:text-white active:scale-95"
            aria-label="Rechercher"
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={2.2} />
          </button>
        ) : null}
      </div>
      <TodayAddMenu
        open={addOpen}
        onClose={() => setAddOpen(false)}
        habitInitialView={habitInitialView}
      />
      <CreateGoalModal open={goalOpen} onClose={() => setGoalOpen(false)} />
    </>
  );
}
