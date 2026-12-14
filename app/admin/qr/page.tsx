import type { Metadata } from "next";
import { QrScreen } from "@/components/owner/QrScreen";

export const metadata: Metadata = { title: "QR code" };

export default function AdminQrPage() {
  return <QrScreen />;
}
