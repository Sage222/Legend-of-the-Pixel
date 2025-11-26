import React from 'react';
import { TileType, GameMap, Player, NPC, Chest } from '../types';

interface GameMapProps {
  mapData: GameMap;
  player: Player;
}

const TILE_COLORS: Record<TileType, string> = {
  [TileType.GRASS]: 'bg-green-800 border-green-900',
  [TileType.TREE]: 'bg-green-950 border-green-900',
  [TileType.WATER]: 'bg-blue-600 border-blue-700',
  [TileType.OCEAN]: 'bg-blue-900 border-blue-950',
  [TileType.WALL]: 'bg-slate-700 border-slate-800',
  [TileType.FLOOR]: 'bg-stone-800 border-stone-900',
  [TileType.DOOR]: 'bg-amber-900 border-amber-950',
  [TileType.VILLAGE_FLOOR]: 'bg-amber-100/10 border-amber-900/20',
  [TileType.MOUNTAIN]: 'bg-stone-700 border-stone-800',
  [TileType.BRIDGE]: 'bg-amber-800 border-amber-900',
  [TileType.CAVE_FLOOR]: 'bg-neutral-900 border-neutral-950',
  [TileType.SAND]: 'bg-yellow-200/20 border-yellow-800/20',
};

const TILE_SYMBOLS: Record<TileType, string> = {
  [TileType.GRASS]: ' ',
  [TileType.TREE]: '🌲',
  [TileType.WATER]: '🌊',
  [TileType.OCEAN]: '🌊',
  [TileType.WALL]: '🧱',
  [TileType.FLOOR]: ' ',
  [TileType.DOOR]: '🚪',
  [TileType.VILLAGE_FLOOR]: ' ',
  [TileType.MOUNTAIN]: '⛰️',
  [TileType.BRIDGE]: '🪵',
  [TileType.CAVE_FLOOR]: ' ',
  [TileType.SAND]: '∴',
};

export const MapRenderer: React.FC<GameMapProps> = ({ mapData, player }) => {
  // Viewport settings
  const VIEW_WIDTH = 25;
  const VIEW_HEIGHT = 17;

  // Calculate Camera Position (Centered on Player)
  let startX = player.x - Math.floor(VIEW_WIDTH / 2);
  let startY = player.y - Math.floor(VIEW_HEIGHT / 2);

  // Clamp Camera to Map Bounds
  if (startX < 0) startX = 0;
  if (startY < 0) startY = 0;
  if (startX + VIEW_WIDTH > mapData.width) startX = Math.max(0, mapData.width - VIEW_WIDTH);
  if (startY + VIEW_HEIGHT > mapData.height) startY = Math.max(0, mapData.height - VIEW_HEIGHT);

  // Generate Render Grid
  const renderGrid = [];
  for (let y = 0; y < VIEW_HEIGHT; y++) {
    const row = [];
    for (let x = 0; x < VIEW_WIDTH; x++) {
      const mapX = startX + x;
      const mapY = startY + y;
      
      if (mapX < mapData.width && mapY < mapData.height) {
        row.push({
           x: mapX,
           y: mapY,
           tile: mapData.tiles[mapY][mapX]
        });
      } else {
        // Out of bounds filler
        row.push(null);
      }
    }
    renderGrid.push(row);
  }

  return (
    <div 
      className="grid gap-0 border-4 border-slate-700 bg-black rounded-lg shadow-2xl overflow-hidden relative select-none"
      style={{
        gridTemplateColumns: `repeat(${VIEW_WIDTH}, minmax(0, 1fr))`,
        maxWidth: '100%',
        aspectRatio: `${VIEW_WIDTH}/${VIEW_HEIGHT}`
      }}
    >
      {renderGrid.map((row, rI) => (
        row.map((cell, cI) => {
          if (!cell) return <div key={`oob-${rI}-${cI}`} className="bg-black" />;

          const { x, y, tile } = cell;

          // Check for entities
          const npc = mapData.npcs.find(n => n.x === x && n.y === y);
          const chest = mapData.chests.find(c => c.x === x && c.y === y);
          const isPlayer = player.x === x && player.y === y;

          let content = TILE_SYMBOLS[tile as TileType];
          let textColor = '';

          if (chest) {
             content = chest.opened ? '📦' : '🎁';
          }
          if (npc) {
             content = npc.symbol;
          }
          if (isPlayer) {
             if (player.mount) {
                 if (player.mount.id === 'raft') content = '⛵';
                 else if (player.mount.id === 'horse') content = '🏇';
                 else content = '🤠';
             } else {
                 content = '🧙‍♂️';
             }
          }

          return (
            <div
              key={`${x}-${y}`}
              className={`flex items-center justify-center text-sm md:text-xl lg:text-2xl aspect-square border-0.5 border-opacity-10 ${TILE_COLORS[tile as TileType]}`}
            >
              <span className={`drop-shadow-sm filter ${textColor} ${isPlayer ? 'z-10 scale-125 transition-transform duration-200' : ''}`}>
                  {content}
              </span>
            </div>
          );
        })
      ))}
    </div>
  );
};