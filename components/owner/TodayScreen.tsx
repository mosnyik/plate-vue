"use client";

import { SyncPill } from "@/components/OfflineBanner";
import { Cube, Eye, Lightbulb, Orbit } from "@/components/icons";
import { OwnerShell } from "@/components/owner/BottomNav";
import { demoMenu } from "@/data/demo-menu";
import { useDishAssets, useDishes } from "@/lib/offline/useOwnerData";
import { useOwnerStore } from "@/lib/offline/useOwnerStore";

interface ViewStats {
  menuOpens: number;
  modelViews: number;
  /** Dishes by number of opens, most first. */
  topDishes: { dishId: string; views: number }[];
}

/**
 * Diner view events are queued on diners' phones and POSTed to /api/events, which
 * only logs them for now. Until they're stored and readable, there are no stats.
 */
function useViewStats(): ViewStats | null {
  return null;
}

export function TodayScreen() {
  useOwnerStore();
  const dishes = useDishes();
  const { glb } = useDishAssets();
  const stats = useViewStats();

  const nameOf = (id: string) => dishes?.find((d) => d.id === id)?.name ?? "A dish";
  // Prefer the most-viewed dish without a model; without stats, the first one without.
  const needs3d = stats
    ? stats.topDishes.find((t) => !glb.has(t.dishId))?.dishId
    : dishes?.find((d) => !glb.has(d.id))?.id;
  const maxViews = Math.max(1, ...(stats?.topDishes.map((t) => t.views) ?? [1]));

  return (
    <OwnerShell active="today">
      <p className="text-body font-medium text-muted">{demoMenu.restaurant.name}</p>
      <div className="mt-1 flex items-center justify-between gap-3">
        <h1 className="text-h1 font-extrabold">Today</h1>
        <SyncPill />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <StatCard icon={<Eye size={18} />} label="Menu opens" value={stats?.menuOpens} />
        <StatCard icon={<Orbit size={18} />} label="Dishes spun in 3D" value={stats?.modelViews} />
      </div>

      <section className="mt-4 rounded-[20px] border border-line bg-white p-5">
        <h2 className="text-h4 font-bold">Most looked at</h2>
        {stats && stats.topDishes.length > 0 ? (
          <ul className="mt-4 space-y-3">
            {stats.topDishes.slice(0, 5).map((t) => (
              <li key={t.dishId}>
                <div className="flex justify-between text-body">
                  <span className="truncate font-medium">{nameOf(t.dishId)}</span>
                  <span className="text-muted">{t.views}</span>
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-line">
                  <div
                    className="h-2 rounded-full bg-jollof"
                    style={{ width: `${(t.views / maxViews) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-body text-muted">
            Once diners scan your QR code, you&apos;ll see which dishes they look at most.
          </p>
        )}
      </section>

      {needs3d && (
        <section className="mt-4 flex gap-3 rounded-[20px] bg-warn-bg p-5 text-warn">
          <Lightbulb size={22} className="mt-0.5 shrink-0" />
          <div>
            <p className="text-body font-semibold">{nameOf(needs3d)} has no 3D model yet.</p>
            <p className="mt-1 text-body">Diners order with more confidence when they can spin the dish.</p>
            <a
              href={`/admin/dish?id=${needs3d}`}
              className="mt-3 inline-flex h-11 items-center gap-1.5 font-semibold text-jollof"
            >
              <Cube size={18} />
              Add 3D model
            </a>
          </div>
        </section>
      )}
    </OwnerShell>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | undefined;
}) {
  return (
    <div className="rounded-[20px] border border-line bg-white p-4">
      <span className="text-jollof">{icon}</span>
      <p className="mt-2 font-display text-h2 font-extrabold leading-none">
        {value === undefined ? "–" : value.toLocaleString("en-NG")}
      </p>
      <p className="mt-1 text-small text-muted">{label}</p>
    </div>
  );
}
