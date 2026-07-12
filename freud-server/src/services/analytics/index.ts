import type { Request, Response } from "express";
import pool from "../../db";

type EventInput = {
  eventType: string;
  brand: string;
  entityId?: string | null;
  properties?: Record<string, unknown>;
};

/**
 * Append one event to analytics_events. Best-effort: it never throws, because
 * analytics must never break a user action — a failed insert is logged and
 * swallowed. Enriches every event with the device id (from the ensureDeviceId
 * cookie middleware) and the request's referrer + Cloudflare country header,
 * so callers only pass the event-specific bits.
 */
export async function recordEvent(
  req: Request,
  res: Response,
  { eventType, brand, entityId = null, properties = {} }: EventInput,
): Promise<void> {
  const deviceId = (res.locals.deviceId as string | undefined) ?? null;
  const referrer = req.get("referer") ?? null;
  // Cloudflare injects CF-IPCountry (two-letter code) when fronting the app.
  const country = (req.get("cf-ipcountry") || "").toUpperCase() || null;

  try {
    await pool.query(
      `INSERT INTO analytics_events (event_type, brand, entity_id, properties, device_id)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        eventType,
        brand,
        entityId,
        JSON.stringify({ ...properties, referrer, country }),
        deviceId,
      ],
    );
  } catch (err) {
    console.error("[analytics] insert failed:", err);
  }
}
