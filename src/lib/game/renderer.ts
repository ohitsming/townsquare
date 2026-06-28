// Core canvas rendering utilities for the TownSquare game world

export const TILE = 48;
export const WORLD_W = 80;
export const WORLD_H = 64;

// Deterministic hash for terrain variation (no random() calls during render)
export function hxy(x: number, y: number): number {
  return Math.abs((x * 374761393 + y * 668265263) ^ (x * 668265263 + y * 374761393)) % 1000;
}

export function drawGrassTile(ctx: CanvasRenderingContext2D, sx: number, sy: number, wx: number, wy: number) {
  const h = hxy(wx, wy);
  const bases = ["#3d6b4a", "#4a7c59", "#426e4d", "#3a6645", "#4d7a55"];
  ctx.fillStyle = bases[h % bases.length];
  ctx.fillRect(sx, sy, TILE, TILE);

  if (h % 5 === 0) {
    ctx.fillStyle = "#5a9060";
    ctx.fillRect(sx + (h % 22) + 2, sy + (h % 18) + 4, 2, 3);
  }
  if (h % 9 === 0) {
    ctx.fillStyle = "#326040";
    ctx.fillRect(sx + (h % 30) + 6, sy + (h % 26) + 8, 3, 2);
  }
  ctx.fillStyle = "rgba(0,0,0,0.04)";
  ctx.fillRect(sx, sy, TILE, 1);
  ctx.fillRect(sx, sy, 1, TILE);
}

export function drawTree(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = "rgba(0,0,0,0.20)";
  ctx.beginPath();
  ctx.ellipse(x + 6, y + 36, 14, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#5c4a1e";
  ctx.fillRect(x + 2, y + 20, 8, 18);
  ctx.fillStyle = "#4a3a14";
  ctx.fillRect(x + 4, y + 22, 3, 14);

  ctx.fillStyle = "#274a24";
  ctx.beginPath(); ctx.arc(x + 6, y + 8, 18, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2d5a27";
  ctx.beginPath(); ctx.arc(x + 6, y + 6, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#356830";
  ctx.beginPath(); ctx.arc(x + 4, y + 2, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#3d7838";
  ctx.beginPath(); ctx.arc(x + 5, y - 4, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#4a8840";
  ctx.fillRect(x + 3, y - 6, 4, 4);
}

export function drawCharacter(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  bobPhase: number,
  color: string,
  hair: string,
  isPlayer: boolean
) {
  const bob = Math.sin(bobPhase) * 1.5;
  const py = Math.floor(y + bob);

  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.beginPath();
  ctx.ellipse(x + 6, y + 22, 7, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#181818";
  ctx.fillRect(x + 1, py + 20, 5, 3);
  ctx.fillRect(x + 8, py + 20, 5, 3);

  ctx.fillStyle = "#2a2a44";
  ctx.fillRect(x + 2, py + 14, 4, 8);
  ctx.fillRect(x + 8, py + 14, 4, 8);

  ctx.fillStyle = color;
  ctx.fillRect(x + 1, py + 6, 10, 10);
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  ctx.fillRect(x + 8, py + 6, 3, 10);
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.fillRect(x + 1, py + 6, 3, 10);

  const armSwing = Math.sin(bobPhase) * 2;
  ctx.fillStyle = color;
  ctx.fillRect(x - 1, py + 7 + armSwing, 3, 7);
  ctx.fillRect(x + 10, py + 7 - armSwing, 3, 7);

  ctx.fillStyle = "#d4a88a";
  ctx.fillRect(x + 4, py + 3, 4, 4);

  ctx.fillStyle = "#f0c090";
  ctx.fillRect(x + 2, py - 4, 8, 9);
  ctx.fillStyle = "#e0b080";
  ctx.fillRect(x + 8, py - 2, 2, 7);

  ctx.fillStyle = hair;
  ctx.fillRect(x + 2, py - 4, 8, 4);
  ctx.fillRect(x + 2, py - 4, 2, 6);
  ctx.fillRect(x + 8, py - 4, 2, 5);

  ctx.fillStyle = "#111";
  ctx.fillRect(x + 4, py, 2, 2);
  ctx.fillRect(x + 8, py, 2, 2);
  ctx.fillStyle = "#fff";
  ctx.fillRect(x + 5, py, 1, 1);
  ctx.fillRect(x + 9, py, 1, 1);

  if (isPlayer) {
    ctx.fillStyle = "rgba(255,255,180,0.9)";
    ctx.fillRect(x + 5, py - 10, 2, 4);
    ctx.fillRect(x + 3, py - 10, 6, 2);
    ctx.fillRect(x + 4, py - 12, 4, 2);
  }
}

export function drawNameTag(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  name: string,
  isReading: boolean,
  bobPhase: number
) {
  const bob = Math.sin(bobPhase) * 1.5;
  const ty = y - 16 + bob;

  ctx.font = "6px monospace";
  const tw = ctx.measureText(name).width;

  if (isReading) {
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(x + 3, ty - 16, 12, 10);
    ctx.fillStyle = "#ffd080";
    ctx.font = "7px monospace";
    ctx.fillText("📖", x + 4, ty - 8);
    ctx.font = "6px monospace";
  }

  ctx.fillStyle = "rgba(0,0,0,0.60)";
  ctx.fillRect(x + 6 - tw / 2 - 3, ty - 8, tw + 6, 10);
  ctx.fillStyle = "#ddeedd";
  ctx.fillText(name, x + 6 - tw / 2, ty);
}

export function drawPressE(ctx: CanvasRenderingContext2D, cx: number, cy: number, frame: number) {
  const pulse = 0.65 + 0.35 * Math.sin(frame * 0.07);
  ctx.font = "7px monospace";
  const txt = "[ E ] READ";
  const tw = ctx.measureText(txt).width;
  ctx.fillStyle = `rgba(10,20,10,${pulse * 0.75})`;
  ctx.fillRect(cx - tw / 2 - 5, cy - 11, tw + 10, 13);
  ctx.fillStyle = `rgba(200,230,100,${pulse})`;
  ctx.fillText(txt, cx - tw / 2, cy);
}
