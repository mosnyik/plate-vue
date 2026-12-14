"use client";

import { useEffect } from "react";
import { startEventFlushing, trackEvent } from "@/lib/offline/events";
import type { ViewEventType } from "@/lib/types";

/** Records a menu_open / dish_open event when mounted. Renders nothing. */
export function TrackView({
  restaurantId,
  type,
  dishId,
}: {
  restaurantId: string;
  type: ViewEventType;
  dishId?: string;
}) {
  useEffect(() => {
    void trackEvent(restaurantId, type, { dishId });
    return startEventFlushing();
  }, [restaurantId, type, dishId]);
  return null;
}
