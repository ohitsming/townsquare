import type { ContentZone } from "@/types/game";

// Static world definition — will be replaced with DB-driven world later

export const CONTENT_ZONES: ContentZone[] = [
  { id: "library-rome",       type: "library", wx: 22, wy: 18, title: "History of Rome",      contentId: "rome-001" },
  { id: "board-digest",       type: "board",   wx: 50, wy: 26, title: "Daily Digest",         contentId: "digest-001" },
  { id: "shrine-philosophy",  type: "shrine",  wx: 28, wy: 44, title: "Ancient Philosophy",   contentId: "phil-001" },
];

export const WORLD_TREES: [number, number][] = [
  [5,5],[8,7],[6,10],[11,4],[13,6],
  [62,6],[64,9],[60,12],[66,14],
  [8,50],[11,52],[57,48],[60,50],[62,45],
  [34,6],[36,8],[33,9],
  [20,30],[21,32],
  [48,40],[50,42],
];

export function getNearbyZone(
  playerWx: number,
  playerWy: number,
  zones: ContentZone[],
  radius = 3.5
): ContentZone | null {
  for (const zone of zones) {
    const dist = Math.hypot(zone.wx - playerWx, zone.wy - playerWy);
    if (dist < radius) return zone;
  }
  return null;
}
