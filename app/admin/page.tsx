import type { Metadata } from "next";
import { AdminApp } from "@/components/AdminApp";

export const metadata: Metadata = { title: "Menu manager" };

/** Owner app. Entirely client-side over IndexedDB so it works with no connection. */
export default function AdminPage() {
  return <AdminApp />;
}
