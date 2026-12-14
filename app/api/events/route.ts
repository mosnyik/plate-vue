import type { ViewEvent } from "@/lib/types";

const TYPES = new Set(["menu_open", "dish_open", "model_view", "ar_launch"]);

/**
 * Receives batches of diner view events. Stub: validates and logs.
 * Next step: insert into Supabase `view_events` (public insert is allowed by RLS).
 */
export async function POST(req: Request) {
  let body: { events?: ViewEvent[] };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const events = (body.events ?? []).filter((e) => e && TYPES.has(e.type)).slice(0, 200);
  console.log(`[api/events] received ${events.length} event(s)`, events);
  return Response.json({ received: events.length });
}
