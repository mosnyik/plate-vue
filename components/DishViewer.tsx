"use client";

import { useEffect, useRef, useState } from "react";
import { trackEvent } from "@/lib/offline/events";

type ModelViewerElement = HTMLElement & {
  canActivateAR?: boolean;
  activateAR?: () => Promise<void>;
};

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      "model-viewer": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        src?: string;
        "ios-src"?: string;
        poster?: string;
        alt?: string;
        ar?: boolean;
        "ar-modes"?: string;
        "camera-controls"?: boolean;
        "touch-action"?: string;
        "shadow-intensity"?: string;
        "auto-rotate"?: boolean;
        loading?: "auto" | "lazy" | "eager";
        reveal?: "auto" | "manual";
      };
    }
  }
}

/**
 * 3D + AR view of a dish using Google's <model-viewer>.
 * The web component is imported on the client only. If the model fails to
 * load (or JS/WebGL is unavailable) the dish photo is shown instead.
 */
export function DishViewer({
  restaurantId,
  dishId,
  name,
  glb,
  usdz,
  poster,
  photo,
}: {
  restaurantId: string;
  dishId: string;
  name: string;
  glb?: string;
  usdz?: string;
  poster?: string;
  photo?: string;
}) {
  const ref = useRef<ModelViewerElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(!glb);
  const [canAR, setCanAR] = useState(false);

  useEffect(() => {
    let cancelled = false;
    import("@google/model-viewer")
      .then(() => !cancelled && setReady(true))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!ready || !el) return;
    let loadedAt = 0;
    const onLoad = () => {
      loadedAt = performance.now();
      setCanAR(Boolean(el.canActivateAR));
    };
    const onError = () => setFailed(true);
    const onAR = (e: Event) => {
      if ((e as CustomEvent<{ status: string }>).detail?.status === "session-started") {
        void trackEvent(restaurantId, "ar_launch", { dishId });
      }
    };
    el.addEventListener("load", onLoad);
    el.addEventListener("error", onError);
    el.addEventListener("ar-status", onAR);
    return () => {
      el.removeEventListener("load", onLoad);
      el.removeEventListener("error", onError);
      el.removeEventListener("ar-status", onAR);
      if (loadedAt) {
        void trackEvent(restaurantId, "model_view", {
          dishId,
          durationMs: Math.round(performance.now() - loadedAt),
        });
      }
    };
  }, [ready, restaurantId, dishId]);

  const launchAR = () => {
    void trackEvent(restaurantId, "ar_launch", { dishId });
    void ref.current?.activateAR?.();
  };

  if (failed || !ready) {
    return (
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-neutral-100 dark:bg-neutral-900">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {photo && <img src={photo} alt={name} className="h-full w-full object-cover" />}
        {!failed && (
          <span className="absolute bottom-3 left-3 rounded-full bg-black/60 px-3 py-1 text-xs text-white">
            Loading 3D…
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-neutral-100 dark:bg-neutral-900">
      <model-viewer
        ref={ref}
        src={glb}
        ios-src={usdz}
        poster={poster ?? photo}
        alt={`3D model of ${name}`}
        ar
        ar-modes="webxr scene-viewer quick-look"
        camera-controls
        touch-action="pan-y"
        shadow-intensity="1"
        auto-rotate
        style={{ width: "100%", height: "100%" }}
      >
        <button
          slot="ar-button"
          onClick={launchAR}
          className="absolute bottom-3 right-3 rounded-full bg-black px-4 py-2 text-sm font-semibold text-white shadow"
        >
          View on your table
        </button>
      </model-viewer>
      {!canAR && (
        <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-black/60 px-3 py-1 text-xs text-white">
          Drag to rotate
        </span>
      )}
    </div>
  );
}
