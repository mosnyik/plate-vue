import type { Metadata } from "next";
import { SettingsScreen } from "@/components/owner/SettingsScreen";

export const metadata: Metadata = { title: "Settings" };

export default function AdminSettingsPage() {
  return <SettingsScreen />;
}
