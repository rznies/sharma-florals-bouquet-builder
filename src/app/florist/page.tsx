import type { Metadata } from "next";
import { FloristApp } from "@/components/FloristApp";

export const metadata: Metadata = {
  title: "Florist desk — Sharma Florals",
  robots: { index: false, follow: false },
};

export default function FloristPage() {
  return <FloristApp />;
}
