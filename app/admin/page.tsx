import type { Metadata } from "next";
import { TodayScreen } from "@/components/owner/TodayScreen";

export const metadata: Metadata = { title: "Today" };

/** Owner app home. Entirely client-side over IndexedDB so it works with no connection. */
export default function AdminTodayPage() {
  return <TodayScreen />;
}
