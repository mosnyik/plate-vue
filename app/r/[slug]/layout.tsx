/** Diner app: dark (charcoal background, cream text), mobile-first. */
export default function DinerLayout({ children }: LayoutProps<"/r/[slug]">) {
  return <div className="flex min-h-dvh flex-1 flex-col bg-charcoal text-cream">{children}</div>;
}
