
export enum GameState {
  START_SCREEN,
  ROAMING,
  DIALOG,
  BATTLE,
  GAME_OVER,
  VICTORY
}

export enum TileType {
  GRASS = 0,
  TREE = 1,
  WATER = 2,
  WALL = 3,
  FLOOR = 4,
  DOOR = 5,
  VILLAGE_FLOOR = 6,
  MOUNTAIN = 7,
  BRIDGE = 8,
  CAVE_FLOOR = 9,
  SAND = 10,
  OCEAN = 11
}

export enum ItemType {
  WEAPON,
  ARMOR,
  POTION,
  KEY_ITEM,
  MOUNT
}

export interface Item {
  id: string;
  name: string;
  type: ItemType;
  value: number; // Damage, Armor, Heal amount, or Speed bonus
  description: string;
}

export interface Stats {
  hp: number;
  maxHp: number;
  str: number;
  ac: number; // Armor Class
  xp: number;
  level: number;
  gold: number;
}

export interface Player extends Stats {
  x: number;
  y: number;
  inventory: Item[];
  equippedWeapon: Item | null;
  equippedArmor: Item | null;
  mount: Item | null;
  quests: Record<string, boolean>;
}

export interface Enemy {
  id: string;
  name: string;
  symbol: string;
  hp: number;
  maxHp: number;
  str: number;
  ac: number; // Armor Class
  xpValue: number;
  goldValue: number;
  dropChance: number;
  dropItem?: Item;
}

export interface DialogOption {
  label: string;
  text: string[];
  action?: 'HEAL' | 'QUEST' | 'TRADE' | 'EXIT';
}

export interface NPC {
  id: string;
  name: string;
  symbol: string;
  x: number;
  y: number;
  dialog: string[]; // Intro text
  options?: DialogOption[]; // Branching choices
  questId?: string;
  questReward?: Item;
}

export interface Chest {
  id: string;
  x: number;
  y: number;
  opened: boolean;
  item?: Item;
  gold?: number;
}

export interface GameMap {
  id: string;
  name: string;
  width: number;
  height: number;
  tiles: number[][];
  npcs: NPC[];
  chests: Chest[];
  enemies: Enemy[]; 
  encounterRate: number;
  exits: { x: number; y: number; targetMap: string; targetX: number; targetY: number }[];
}
