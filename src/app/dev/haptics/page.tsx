import { notFound } from "next/navigation";
import { DevHapticsClient } from "@/components/dev/DevHapticsClient";

export default function DevHapticsPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return <DevHapticsClient />;
}
