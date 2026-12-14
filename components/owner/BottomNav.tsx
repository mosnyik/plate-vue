import { Home, List, QrCode, Settings } from "@/components/icons";

const TABS = [
  { key: "today", href: "/admin", label: "Today", Icon: Home },
  { key: "dishes", href: "/admin/dishes", label: "Dishes", Icon: List },
  { key: "qr", href: "/admin/qr", label: "QR code", Icon: QrCode },
  { key: "settings", href: "/admin/settings", label: "Settings", Icon: Settings },
] as const;

export type OwnerTab = (typeof TABS)[number]["key"];

/**
 * Owner bottom navigation. Plain <a> links on purpose: offline, the service worker
 * answers full page loads from its cache, while next/link's client fetches would fail.
 */
export function BottomNav({ active }: { active: OwnerTab }) {
  return (
    <nav className="no-print fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto flex max-w-md">
        {TABS.map(({ key, href, label, Icon }) => {
          const on = key === active;
          return (
            <li key={key} className="flex-1">
              <a
                href={href}
                aria-current={on ? "page" : undefined}
                className={`flex h-16 flex-col items-center justify-center gap-1 text-small ${
                  on ? "font-semibold text-jollof" : "text-muted"
                }`}
              >
                <Icon size={22} />
                {label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Page frame for the tabbed owner screens. */
export function OwnerShell({ active, children }: { active: OwnerTab; children: React.ReactNode }) {
  return (
    <>
      <main className="mx-auto w-full max-w-md flex-1 px-4 pb-28 pt-6">{children}</main>
      <BottomNav active={active} />
    </>
  );
}
