"use client";

import QRCode from "qrcode";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Check, Download, Share } from "@/components/icons";
import { LogoMark } from "@/components/Logo";
import { OwnerShell } from "@/components/owner/BottomNav";
import { demoMenu } from "@/data/demo-menu";

const noop = () => () => {};

/** The restaurant's one QR code, a tent-card preview, print and share. */
export function QrScreen() {
  const { name, slug } = demoMenu.restaurant;
  const origin = useSyncExternalStore(
    noop,
    () => location.origin,
    () => "",
  );
  // Same link as scripts/generate-qr.mjs: src=qr lets analytics tell scans from shared links.
  const qrUrl = origin ? `${origin}/r/${slug}?src=qr` : "";
  const shareUrl = origin ? `${origin}/r/${slug}` : "";
  const [svg, setSvg] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!qrUrl) return;
    QRCode.toString(qrUrl, {
      type: "svg",
      errorCorrectionLevel: "M",
      margin: 0,
      color: { dark: "#1A1614", light: "#FAF6F0" },
    })
      .then(setSvg)
      .catch(() => setSvg(""));
  }, [qrUrl]);

  const share = async () => {
    const data = { title: `${name} menu`, text: "See the food before you order.", url: shareUrl };
    if (navigator.share) {
      try {
        await navigator.share(data);
        return;
      } catch {
        // cancelled or unavailable: fall through to copying
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // nothing else to try; the link is shown below for manual copying
    }
  };

  return (
    <OwnerShell active="qr">
      <div className="no-print">
        <h1 className="text-h1 font-extrabold">Your QR code</h1>
        <p className="mt-2 text-body text-muted">
          One code for every table. It never changes, even when you edit the menu.
        </p>

        <div className="mt-6">
          <TentCard name={name} svg={svg} />
        </div>

        <div className="mt-6 space-y-3">
          <button
            onClick={() => window.print()}
            disabled={!svg}
            className="flex h-14 w-full items-center justify-center gap-2 rounded-[16px] bg-jollof text-lead font-semibold text-white disabled:opacity-40"
          >
            <Download size={20} />
            Download table cards (PDF)
          </button>
          <button
            onClick={share}
            disabled={!shareUrl}
            className="flex h-14 w-full items-center justify-center gap-2 rounded-[16px] border border-input bg-white text-lead font-semibold disabled:opacity-40"
          >
            {copied ? <Check size={20} className="text-basil" /> : <Share size={20} />}
            {copied ? "Link copied" : "Share menu link"}
          </button>
        </div>
        <p className="mt-4 break-all text-center text-small text-muted">{shareUrl}</p>
      </div>

      {/* Print layout: four table cards per page. Choose "Save as PDF" in the print dialog. */}
      <div className="hidden print:grid print:grid-cols-2 print:gap-6">
        {[0, 1, 2, 3].map((i) => (
          <TentCard key={i} name={name} svg={svg} />
        ))}
      </div>
    </OwnerShell>
  );
}

function TentCard({ name, svg }: { name: string; svg: string }) {
  return (
    <div className="break-inside-avoid rounded-[20px] bg-charcoal p-6 text-center text-cream [print-color-adjust:exact]">
      <div className="flex items-center justify-center gap-2">
        <LogoMark size={28} onDark />
        <span className="font-display text-h4 font-extrabold">{name}</span>
      </div>
      <div className="mx-auto mt-5 w-[200px] max-w-full rounded-[16px] bg-cream p-4">
        {svg ? (
          <div
            className="aspect-square w-full [&>svg]:h-full [&>svg]:w-full"
            role="img"
            aria-label="QR code for your menu"
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        ) : (
          <div className="aspect-square w-full animate-pulse rounded-lg bg-line" />
        )}
      </div>
      <p className="mt-5 font-display text-h4 font-extrabold">See the food before you order</p>
      <p className="mt-1 text-small text-dark-faint">Scan with your phone camera</p>
    </div>
  );
}
