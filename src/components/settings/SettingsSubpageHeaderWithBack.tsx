"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  settingsSubpageBackHref,
  settingsSubpageBackLabel,
} from "@/lib/profile-settings-nav";
import { SettingsSubpageHeader } from "@/components/settings/SettingsSubpageHeader";

type SettingsSubpageHeaderWithBackProps = {
  title: string;
  parentPath?: string;
};

function SettingsSubpageHeaderWithBackInner({
  title,
  parentPath = "/settings",
}: SettingsSubpageHeaderWithBackProps) {
  const from = useSearchParams().get("from");
  return (
    <SettingsSubpageHeader
      title={title}
      backHref={settingsSubpageBackHref(from, parentPath)}
      backLabel={settingsSubpageBackLabel(from)}
    />
  );
}

export function SettingsSubpageHeaderWithBack(props: SettingsSubpageHeaderWithBackProps) {
  return (
    <Suspense
      fallback={
        <SettingsSubpageHeader
          title={props.title}
          backHref={props.parentPath ?? "/settings"}
        />
      }
    >
      <SettingsSubpageHeaderWithBackInner {...props} />
    </Suspense>
  );
}
