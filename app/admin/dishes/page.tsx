import type { Metadata } from "next";
import { AdminApp } from "@/components/AdminApp";

export const metadata: Metadata = { title: "Dishes" };

/** Owner dish list. Client-side over IndexedDB so it works with no connection. */
export default function AdminDishesPage() {
  return <AdminApp />;
}
