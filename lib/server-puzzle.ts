import "server-only";
import generated from "@/content/generated.json";
import event from "@/content/event.json";
import { publicPuzzle, checkSolution } from "./puzzle.mjs";
import type { PublicPuzzle, Invitation } from "./types";
export function getPublicPuzzle(): PublicPuzzle { return publicPuzzle(generated); }
export function validate(entries: Record<string,string>, message:string) { return checkSolution(generated, entries, message); }
export function invitation(): Invitation {
  const url = process.env.EVENT_MAPS_URL || event.mapsUrl;
  let mapsUrl: string | null = null;
  if (url) { try { const u = new URL(url); if (u.protocol === "https:" && (u.hostname === "maps.app.goo.gl" || u.hostname === "maps.google.com" || u.hostname === "www.google.com" || u.hostname === "google.com" || u.hostname === "goo.gl")) mapsUrl = u.href; } catch {} }
  return {...event, time:process.env.EVENT_TIME || event.time, address:process.env.EVENT_ADDRESS || event.address, mapsUrl};
}

