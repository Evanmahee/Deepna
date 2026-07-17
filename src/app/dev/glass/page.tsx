import { notFound } from "next/navigation";
import { GlassShowcase } from "@/components/dev/GlassShowcase";

export const metadata = {
  title: "Glass Showcase — Deepna",
};

export default function GlassDevPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return <GlassShowcase />;
}
