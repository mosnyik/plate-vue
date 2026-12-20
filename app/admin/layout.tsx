/** Owner app: light (cream background, white cards), mobile-first. */
export default function OwnerLayout({ children }: LayoutProps<"/admin">) {
  return <div className="flex min-h-dvh flex-1 flex-col bg-cream text-charcoal">{children}</div>;
}
