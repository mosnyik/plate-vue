"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Ruler } from "@/components/icons";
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

type Mode = "3d" | "photo";

/**
 * The dish stage: 3D + AR view using Google's <model-viewer>, with a 3D / Photo /
 * On my table switch. The web component is imported on the client only. If the model
 * fails to load (or JS/WebGL is unavailable) the dish photo is shown instead.
 */
export function DishViewer({
  restaurantId,
  dishId,
  name,
  glb,
  usdz,
  poster,
  photo,
  backHref,
  widthCm,
}: {
  restaurantId: string;
  dishId: string;
  name: string;
  glb?: string;
  usdz?: string;
  poster?: string;
  photo?: string;
  backHref: string;
  widthCm?: number | null;
}) {
  const ref = useRef<ModelViewerElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(!glb);
  const [canAR, setCanAR] = useState(false);
  const [mode, setMode] = useState<Mode>(glb ? "3d" : "photo");

  useEffect(() => {
    if (!glb) return;
    let cancelled = false;
    import("@google/model-viewer")
      .then(() => !cancelled && setReady(true))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [glb]);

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
    setMode("3d");
    void trackEvent(restaurantId, "ar_launch", { dishId });
    void ref.current?.activateAR?.();
  };

  const has3d = Boolean(glb) && !failed;
  const showPhoto = mode === "photo" || !has3d || !ready;

  return (
    <div className="relative h-[430px] w-full overflow-hidden bg-stage">
      {has3d && ready && (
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
          // Leaves room for the buttons, so they don't cover the base of tall bottles.
          style={{ width: "100%", height: "calc(100% - 84px)", backgroundColor: "transparent" }}
        >
          {/* Hide model-viewer's own AR button; "On my table" below launches AR. */}
          <span slot="ar-button" style={{ display: "none" }} />
        </model-viewer>
      )}

      {showPhoto && (
        <div className="absolute inset-0 bg-stage">
          {photo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt={name} className="h-full w-full object-cover" />
          )}
          {has3d && !ready && (
            <span className="absolute bottom-20 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-small text-cream">
              Getting the 3D view ready…
            </span>
          )}
        </div>
      )}

      <Link
        href={backHref}
        aria-label="Back to the menu"
        className="absolute left-4 top-[max(16px,env(safe-area-inset-top))] flex h-11 w-11 items-center justify-center rounded-full bg-charcoal/80 text-cream backdrop-blur"
      >
        <ArrowLeft size={20} />
      </Link>

      {widthCm ? (
        <span className="absolute right-4 top-[max(20px,env(safe-area-inset-top))] inline-flex h-9 items-center gap-1.5 rounded-full bg-charcoal/80 px-3 text-small font-medium text-cream backdrop-blur">
          <Ruler size={16} className="text-plantain" />
          Real size: {widthCm} cm wide
        </span>
      ) : null}

      {has3d && mode === "3d" && ready && (
        <p className="pointer-events-none absolute inset-x-0 bottom-[76px] text-center text-small text-dark-muted">
          Drag to spin · pinch to zoom
        </p>
      )}

      {has3d && (
        <div
          role="tablist"
          aria-label="How to view this dish"
          className="absolute inset-x-4 bottom-4 flex h-12 rounded-full bg-charcoal/85 p-1 backdrop-blur"
        >
          <Segment active={mode === "3d"} onClick={() => setMode("3d")}>
            3D
          </Segment>
          <Segment active={mode === "photo"} onClick={() => setMode("photo")}>
            Photo
          </Segment>
          {canAR && (
            <Segment active={false} onClick={launchAR}>
              On my table
            </Segment>
          )}
        </div>
      )}
    </div>
  );
}

function Segment({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`flex-1 rounded-full text-body font-semibold ${
        active ? "bg-plantain text-charcoal" : "text-dark-muted"
      }`}
    >
      {children}
    </button>
  );
}
