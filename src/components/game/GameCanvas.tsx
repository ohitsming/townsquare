"use client";

import { useEffect, useRef, useCallback } from "react";
import {
  TILE, WORLD_W, WORLD_H,
  hxy, drawGrassTile, drawTree, drawCharacter, drawNameTag, drawPressE,
} from "@/lib/game/renderer";
import { CONTENT_ZONES, WORLD_TREES, getNearbyZone } from "@/lib/game/world";
import type { ContentZone } from "@/types/game";

// Placeholder NPCs until multiplayer is wired up
const PLACEHOLDER_NPCS = [
  { id:"1", name:"sara",    color:"#e87070", hair:"#a03030", wx:24, wy:19, reading:"History of Rome", wander:3 },
  { id:"2", name:"anon_42", color:"#7090e8", hair:"#304080", wx:42, wy:32, reading:null,              wander:7 },
  { id:"3", name:"marcus",  color:"#e8c050", hair:"#806020", wx:52, wy:25, reading:"Daily Digest",    wander:2 },
  { id:"4", name:"priya",   color:"#70e870", hair:"#308030", wx:30, wy:42, reading:null,              wander:5 },
];

interface NpcState {
  id: string; name: string; color: string; hair: string;
  wx: number; wy: number; reading: string | null; wander: number;
  x: number; y: number; vx: number; vy: number;
  bobPhase: number; wanderAngle: number; wanderTimer: number;
}

interface DrawableObject {
  type: "tree" | "zone" | "npc" | "player";
  sortY: number;
  data?: unknown;
}

const PIXEL_SCALE = 0.5;

export default function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({
    player: { wx: 38, wy: 30, moving: false },
    cam: { x: 0, y: 0 },
    keys: {} as Record<string, boolean>,
    frame: 0,
    wasdAlpha: 1.0,
    wasdFading: false,
    notif: { text: "", alpha: 0, timer: 0 },
    npcs: [] as NpcState[],
    nearbyZone: null as ContentZone | null,
    animId: 0,
  });

  const drawZoneObject = useCallback((
    ctx: CanvasRenderingContext2D,
    zone: ContentZone,
    sx: number,
    sy: number,
    frame: number
  ) => {
    if (zone.type === "library") {
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      ctx.fillRect(sx + 6, sy + 48, 60, 8);
      ctx.fillStyle = "#6a5530";
      ctx.fillRect(sx - 2, sy + 46, 68, 8);
      ctx.fillStyle = "#9a8560";
      ctx.fillRect(sx, sy + 14, 64, 36);
      ctx.fillStyle = "#8b7350";
      ctx.fillRect(sx + 2, sy + 16, 60, 32);
      ctx.fillStyle = "#7a6340";
      for (let r = 0; r < 3; r++)
        for (let c = 0; c < 5; c++)
          ctx.fillRect(sx + 4 + c * 12, sy + 20 + r * 9, 10, 7);
      ctx.fillStyle = "#6b2020";
      ctx.fillRect(sx - 6, sy + 6, 76, 12);
      ctx.fillStyle = "#8b2828";
      ctx.fillRect(sx - 4, sy + 4, 72, 6);
      ctx.fillStyle = "#aa3030";
      ctx.fillRect(sx - 2, sy + 2, 68, 5);
      ctx.fillStyle = "#cc4444";
      ctx.fillRect(sx + 2, sy, 60, 4);
      ctx.fillStyle = "#b8ccd8";
      ctx.fillRect(sx + 8,  sy + 22, 16, 13);
      ctx.fillRect(sx + 40, sy + 22, 16, 13);
      ctx.fillStyle = "#8aaabb";
      ctx.fillRect(sx + 10, sy + 24, 5, 9);
      ctx.fillRect(sx + 17, sy + 24, 5, 9);
      ctx.fillRect(sx + 42, sy + 24, 5, 9);
      ctx.fillRect(sx + 49, sy + 24, 5, 9);
      ctx.fillStyle = "rgba(255,220,120,0.15)";
      ctx.fillRect(sx + 8,  sy + 22, 16, 13);
      ctx.fillRect(sx + 40, sy + 22, 16, 13);
      ctx.fillStyle = "#5c3a1e";
      ctx.fillRect(sx + 26, sy + 30, 16, 20);
      ctx.fillStyle = "#4a2a10";
      ctx.fillRect(sx + 28, sy + 32, 5, 16);
      ctx.fillRect(sx + 35, sy + 32, 5, 16);
      ctx.fillStyle = "#c8a830";
      ctx.fillRect(sx + 33, sy + 42, 3, 3);
      ctx.fillStyle = "#b09070";
      ctx.fillRect(sx + 6,  sy + 18, 6, 30);
      ctx.fillRect(sx + 52, sy + 18, 6, 30);
      ctx.fillStyle = "#c0a080";
      ctx.fillRect(sx + 6,  sy + 18, 3, 30);
      ctx.fillStyle = "#d4b870";
      ctx.fillRect(sx + 22, sy + 17, 20, 7);
      ctx.fillStyle = "#4a2a10";
      ctx.font = "4px monospace";
      ctx.fillText("LIBRARY", sx + 24, sy + 22);
    }

    else if (zone.type === "board") {
      ctx.fillStyle = "rgba(0,0,0,0.18)";
      ctx.fillRect(sx + 6, sy + 38, 14, 6);
      ctx.fillStyle = "#5c4a1e";
      ctx.fillRect(sx + 10, sy + 16, 6, 26);
      ctx.fillStyle = "#4a3a14";
      ctx.fillRect(sx + 11, sy + 18, 3, 22);
      ctx.fillStyle = "#3a2a08";
      ctx.fillRect(sx + 8, sy + 36, 10, 6);
      ctx.fillStyle = "#7a5a14";
      ctx.fillRect(sx, sy, 32, 22);
      ctx.fillStyle = "#c8a860";
      ctx.fillRect(sx + 2, sy + 2, 28, 18);
      ctx.fillStyle = "#f0e8d0";
      ctx.fillRect(sx + 4, sy + 4, 10, 12);
      ctx.fillRect(sx + 16, sy + 4, 10, 8);
      ctx.fillRect(sx + 16, sy + 14, 10, 5);
      ctx.fillStyle = "#8a7040";
      ctx.fillRect(sx + 5,  sy + 6,  8, 1);
      ctx.fillRect(sx + 5,  sy + 8,  8, 1);
      ctx.fillRect(sx + 5,  sy + 10, 5, 1);
      ctx.fillRect(sx + 17, sy + 6,  8, 1);
      ctx.fillRect(sx + 17, sy + 8,  8, 1);
      ctx.fillRect(sx + 17, sy + 15, 8, 1);
      ctx.fillStyle = "#cc3333";
      ctx.fillRect(sx + 3,  sy + 3, 3, 3);
      ctx.fillStyle = "#3366cc";
      ctx.fillRect(sx + 15, sy + 3, 3, 3);
      ctx.fillRect(sx + 25, sy + 3, 3, 3);
    }

    else if (zone.type === "shrine") {
      const pulse = 0.55 + 0.45 * Math.sin(frame * 0.035);
      ctx.fillStyle = `rgba(100,150,255,${pulse * 0.10})`;
      ctx.beginPath(); ctx.arc(sx + 16, sy + 18, 32, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(0,0,0,0.15)";
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 44, 18, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#44445a";
      ctx.fillRect(sx + 2, sy + 32, 28, 14);
      ctx.fillStyle = "#555570";
      ctx.fillRect(sx + 4, sy + 28, 24, 8);
      ctx.fillStyle = "#666688";
      ctx.fillRect(sx + 6, sy + 25, 20, 6);
      ctx.fillStyle = "#223366";
      ctx.fillRect(sx + 7, sy + 12, 18, 16);
      ctx.fillStyle = "#334488";
      ctx.fillRect(sx + 9, sy + 10, 14, 16);
      ctx.fillStyle = "#eeeeff";
      ctx.fillRect(sx + 12, sy + 11, 10, 14);
      ctx.fillStyle = "#ccccee";
      for (let i = 0; i < 5; i++)
        ctx.fillRect(sx + 13, sy + 13 + i * 2, 7, 1);
      ctx.fillStyle = `rgba(160,190,255,${pulse * 0.5})`;
      ctx.fillRect(sx + 9, sy + 10, 14, 16);
      for (let i = 0; i < 4; i++) {
        const angle = (frame * 0.02 + i * Math.PI / 2);
        const r = 12 + Math.sin(frame * 0.03 + i) * 4;
        const px = sx + 16 + Math.cos(angle) * r;
        const py = sy + 14 + Math.sin(angle) * r * 0.5;
        ctx.fillStyle = `rgba(180,210,255,${pulse * 0.9})`;
        ctx.fillRect(px, py, 2, 2);
      }
    }
  }, []);

  const drawMinimap = useCallback((
    ctx: CanvasRenderingContext2D,
    canvasW: number,
    playerWx: number,
    playerWy: number,
    npcs: NpcState[]
  ) => {
    const MW = 80, MH = 56;
    const mx = canvasW - MW - 6;
    const my = 6;

    ctx.fillStyle = "rgba(0,0,0,0.7)";
    ctx.fillRect(mx - 1, my - 1, MW + 2, MH + 2);
    ctx.fillStyle = "rgba(25,45,25,0.88)";
    ctx.fillRect(mx, my, MW, MH);

    ctx.fillStyle = "#2a4a24";
    WORLD_TREES.forEach(([tx, ty]) => {
      ctx.fillRect(mx + Math.floor(tx * MW / WORLD_W), my + Math.floor(ty * MH / WORLD_H), 1, 1);
    });

    const zoneColors = { library: "#8b2020", board: "#886614", shrine: "#3355cc" };
    CONTENT_ZONES.forEach(z => {
      ctx.fillStyle = zoneColors[z.type];
      const ox = mx + Math.floor(z.wx * MW / WORLD_W);
      const oy = my + Math.floor(z.wy * MH / WORLD_H);
      ctx.fillRect(ox - 1, oy - 1, 3, 3);
    });

    npcs.forEach(npc => {
      ctx.fillStyle = npc.color;
      ctx.fillRect(
        mx + Math.floor((npc.x / TILE) * MW / WORLD_W) - 1,
        my + Math.floor((npc.y / TILE) * MH / WORLD_H) - 1,
        2, 2
      );
    });

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(
      mx + Math.floor(playerWx * MW / WORLD_W) - 1,
      my + Math.floor(playerWy * MH / WORLD_H) - 1,
      3, 3
    );

    ctx.strokeStyle = "rgba(70,110,70,0.5)";
    ctx.lineWidth = 0.5;
    ctx.strokeRect(mx, my, MW, MH);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const s = stateRef.current;

    // Init NPCs
    s.npcs = PLACEHOLDER_NPCS.map((npc, i) => ({
      ...npc,
      x: npc.wx * TILE,
      y: npc.wy * TILE,
      vx: 0, vy: 0,
      bobPhase: i * 1.57,
      wanderAngle: (i / PLACEHOLDER_NPCS.length) * Math.PI * 2,
      wanderTimer: 60 + i * 40,
    }));

    // Initial notification
    const reader = PLACEHOLDER_NPCS.find(n => n.reading);
    if (reader) {
      s.notif = { text: `${reader.name} is reading "${reader.reading}"`, alpha: 1, timer: 220 };
    }

    function resize() {
      if (!canvas) return;
      const wrapper = canvas.parentElement!;
      canvas.width  = Math.floor(wrapper.clientWidth  / PIXEL_SCALE);
      canvas.height = Math.floor(wrapper.clientHeight / PIXEL_SCALE);
      ctx!.imageSmoothingEnabled = false;
    }
    window.addEventListener("resize", resize);
    resize();

    function onKeyDown(e: KeyboardEvent) {
      s.keys[e.key.toLowerCase()] = true;
      if (["arrowup","arrowdown","arrowleft","arrowright","w","a","s","d"].includes(e.key.toLowerCase())) {
        e.preventDefault();
        s.wasdFading = true;
      }
    }
    function onKeyUp(e: KeyboardEvent) { s.keys[e.key.toLowerCase()] = false; }
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    function update() {
      s.frame++;
      const speed = 0.09;
      let moved = false;

      if (s.keys["w"] || s.keys["arrowup"])    { s.player.wy -= speed; moved = true; }
      if (s.keys["s"] || s.keys["arrowdown"])  { s.player.wy += speed; moved = true; }
      if (s.keys["a"] || s.keys["arrowleft"])  { s.player.wx -= speed; moved = true; }
      if (s.keys["d"] || s.keys["arrowright"]) { s.player.wx += speed; moved = true; }

      s.player.wx = Math.max(1, Math.min(WORLD_W - 2, s.player.wx));
      s.player.wy = Math.max(1, Math.min(WORLD_H - 2, s.player.wy));
      s.player.moving = moved;
      if (moved && !s.wasdFading) s.wasdFading = true;
      if (s.wasdFading) s.wasdAlpha = Math.max(0, s.wasdAlpha - 0.006);

      s.nearbyZone = getNearbyZone(s.player.wx, s.player.wy, CONTENT_ZONES);

      // Update NPCs
      s.npcs.forEach((npc, i) => {
        npc.bobPhase += 0.07;
        npc.wanderTimer--;
        if (npc.wanderTimer <= 0) {
          npc.wanderTimer = 80 + Math.sin(i + s.frame * 0.001) * 60 + 60;
          npc.wanderAngle += (Math.sin(s.frame * 0.01 + i * 2.3) - 0.5) * Math.PI * 1.2;
        }
        const homeX = npc.wx * TILE;
        const homeY = npc.wy * TILE;
        const dist = Math.hypot(npc.x - homeX, npc.y - homeY);
        if (dist > npc.wander * TILE) {
          const angle = Math.atan2(homeY - npc.y, homeX - npc.x);
          npc.vx += (Math.cos(angle) * 0.4 - npc.vx) * 0.1;
          npc.vy += (Math.sin(angle) * 0.4 - npc.vy) * 0.1;
        } else {
          const ws = npc.reading ? 0.15 : 0.3;
          npc.vx += (Math.cos(npc.wanderAngle) * ws - npc.vx) * 0.04;
          npc.vy += (Math.sin(npc.wanderAngle) * ws - npc.vy) * 0.04;
        }
        npc.x += npc.vx;
        npc.y += npc.vy;
      });

      if (s.notif.timer > 0) {
        s.notif.timer--;
        if (s.notif.timer < 50) s.notif.alpha = s.notif.timer / 50;
      }
    }

    function render() {
      if (!canvas || !ctx) return;
      const W = canvas.width;
      const H = canvas.height;
      const t = s.frame;

      const playerPx = s.player.wx * TILE;
      const playerPy = s.player.wy * TILE;
      s.cam.x = playerPx - W / 2;
      s.cam.y = playerPy - H / 2;

      ctx.fillStyle = "#111a0f";
      ctx.fillRect(0, 0, W, H);

      // Tiles
      const tx0 = Math.max(0, Math.floor(s.cam.x / TILE));
      const tx1 = Math.min(WORLD_W, Math.ceil((s.cam.x + W) / TILE) + 1);
      const ty0 = Math.max(0, Math.floor(s.cam.y / TILE));
      const ty1 = Math.min(WORLD_H, Math.ceil((s.cam.y + H) / TILE) + 1);
      for (let ty = ty0; ty < ty1; ty++)
        for (let tx = tx0; tx < tx1; tx++)
          drawGrassTile(ctx, Math.floor(tx * TILE - s.cam.x), Math.floor(ty * TILE - s.cam.y), tx, ty);

      // Build Y-sorted render list
      const renderables: DrawableObject[] = [];
      WORLD_TREES.forEach(([tx, ty]) => renderables.push({ type:"tree", sortY: ty + 0.5, data: [tx, ty] }));
      CONTENT_ZONES.forEach(z => renderables.push({ type:"zone", sortY: z.wy + 1.5, data: z }));
      s.npcs.forEach(npc => renderables.push({ type:"npc", sortY: npc.y / TILE, data: npc }));
      renderables.push({ type:"player", sortY: s.player.wy });
      renderables.sort((a, b) => a.sortY - b.sortY);

      renderables.forEach(r => {
        if (r.type === "tree") {
          const [tx, ty] = r.data as [number, number];
          const sx = Math.floor(tx * TILE - s.cam.x - 6);
          const sy = Math.floor(ty * TILE - s.cam.y - 24);
          if (sx < -40 || sx > W + 10 || sy < -50 || sy > H + 10) return;
          drawTree(ctx, sx, sy);
        }

        else if (r.type === "zone") {
          const zone = r.data as ContentZone;
          const sx = Math.floor(zone.wx * TILE - s.cam.x - 32);
          const sy = Math.floor(zone.wy * TILE - s.cam.y - 52);
          if (sx < -80 || sx > W + 20 || sy < -70 || sy > H + 20) return;
          drawZoneObject(ctx, zone, sx, sy, t);
          if (s.nearbyZone?.id === zone.id) {
            drawPressE(ctx,
              Math.floor(zone.wx * TILE - s.cam.x),
              Math.floor(zone.wy * TILE - s.cam.y - 58),
              t
            );
          }
        }

        else if (r.type === "npc") {
          const npc = r.data as NpcState;
          const sx = Math.floor(npc.x - s.cam.x - 6);
          const sy = Math.floor(npc.y - s.cam.y - 22);
          if (sx < -30 || sx > W + 10 || sy < -40 || sy > H + 10) return;
          drawCharacter(ctx, sx, sy, npc.bobPhase, npc.color, npc.hair, false);
          drawNameTag(ctx, sx, sy, npc.name, !!npc.reading, npc.bobPhase);
        }

        else if (r.type === "player") {
          const sx = Math.floor(W / 2 - 6);
          const sy = Math.floor(H / 2 - 22);
          const bob = s.player.moving ? s.frame * 0.14 : 0;
          drawCharacter(ctx, sx, sy, bob, "#5588cc", "#224488", true);
        }
      });

      // Minimap
      drawMinimap(ctx, W, s.player.wx, s.player.wy, s.npcs);

      // Online count
      ctx.font = "6px monospace";
      const oc = `● 12 online`;
      const ocw = ctx.measureText(oc).width;
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      ctx.fillRect(W - ocw - 14, 70, ocw + 8, 12);
      ctx.fillStyle = "#6dc86d";
      ctx.fillText(oc, W - ocw - 10, 79);

      // WASD hint
      if (s.wasdAlpha > 0) {
        ctx.font = "7px monospace";
        const hint = "WASD  /  ARROWS  to move";
        const hw = ctx.measureText(hint).width;
        ctx.fillStyle = `rgba(0,0,0,${s.wasdAlpha * 0.55})`;
        ctx.fillRect(W / 2 - hw / 2 - 7, H - 18, hw + 14, 13);
        ctx.fillStyle = `rgba(180,190,160,${s.wasdAlpha * 0.85})`;
        ctx.fillText(hint, W / 2 - hw / 2, H - 8);
      }

      // Ambient notification
      if (s.notif.timer > 0) {
        ctx.font = "6px monospace";
        const nw = ctx.measureText(s.notif.text).width;
        ctx.fillStyle = `rgba(0,0,0,${s.notif.alpha * 0.6})`;
        ctx.fillRect(6, H - 22, nw + 14, 14);
        ctx.fillStyle = `rgba(240,200,80,${s.notif.alpha})`;
        ctx.fillText(s.notif.text, 12, H - 11);
      }
    }

    function loop() {
      update();
      render();
      s.animId = requestAnimationFrame(loop);
    }

    s.animId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(s.animId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [drawZoneObject, drawMinimap]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: "100%",
        height: "100%",
        display: "block",
        imageRendering: "pixelated",
      }}
    />
  );
}
