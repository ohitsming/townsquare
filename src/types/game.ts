export interface Player {
  id: string;
  name: string;
  x: number;       // world tile X
  y: number;       // world tile Y
  color: string;
  hairColor: string;
  readingContentId: string | null;
}

export interface ContentZone {
  id: string;
  type: "library" | "board" | "shrine";
  wx: number;
  wy: number;
  title: string;
  contentId: string;
}

export interface WorldChunk {
  chunkX: number;
  chunkY: number;
  tiles: number[][];    // 2D tile type array
  objects: ContentZone[];
}

export interface GameState {
  player: {
    wx: number;
    wy: number;
    moving: boolean;
  };
  remotePlayers: Player[];
  nearbyZone: ContentZone | null;
  onlineCount: number;
}

export interface Notification {
  text: string;
  alpha: number;
  timer: number;
}
