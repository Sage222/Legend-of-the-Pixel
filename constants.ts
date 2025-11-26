
import { GameMap, TileType, Item, ItemType, Enemy, Chest, NPC, DialogOption } from './types';
import { roll, randomChoice } from './utils';

// --- Funny Dialog Banks ---

const HIT_MESSAGES = [
    "You poke it with intent.",
    "Violence happened.",
    "You enact kinetic diplomacy.",
    "POW! Right in the pixels.",
    "You swing wildly and get lucky.",
    "The enemy questions its life choices.",
    "Oof. That looked painful.",
    "Critical hit on its self-esteem!",
    "You reduce its HP and its dignity.",
    "Smack! Bop! Bam!",
    "You slap it with a fish. Metaphorically.",
    "The physics engine approves this hit.",
    "You firmly disagree with its existence.",
    "Bonk!",
    "You apply percussive maintenance.",
    "It takes 1d4 emotional damage.",
    "You ruin its day.",
    "You delete its sys32 folder.",
    "You hit it with a DMCA takedown.",
    "Git commit -m 'Violence'.",
    "You unsubscribe from its newsletter.",
    "Kablamo!",
    "You boop the snoot. Hard."
];

const MISS_MESSAGES = [
    "You attack the darkness... and miss.",
    "You trip over a polygon.",
    "The enemy stepped slightly to the left.",
    "Lag! It was lag!",
    "You whiffed harder than a breeze.",
    "The air takes critical damage.",
    "Your weapon is on strike.",
    "Miss! (Insert sad trombone sound)",
    "You tried. You really did.",
    "The enemy looks embarrassed for you.",
    "Swing and a miss.",
    "You calculate the trajectory poorly.",
    "RNG says no.",
    "404: Hit not found.",
    "You flail impotently.",
    "Your attack is buffering...",
    "You forgot to attack."
];

const ENEMY_MESSAGES = [
    "It bites your shin.",
    "It calls your mother a hamster.",
    "It enacts vengeance for its fallen brethren.",
    "Ouch! That's gonna leave a mark.",
    "It attacks with the fury of a mild headache.",
    "You take emotional damage.",
    "The enemy rolls a natural 20.",
    "It nibbles you.",
    "You got bonked.",
    "The enemy used 'Tackle'. It's super effective.",
    "It steps on your toe.",
    "It gives you a mean look.",
    "It posts a mean tweet about you.",
    "It spoils a movie you haven't seen.",
    "It steals your lunch money."
];

const NPC_QUOTES = [
    "I used to be an adventurer, then I learned to code.",
    "Have you seen my keys? They're 8-bit.",
    "The economy is in shambles.",
    "I'm just an NPC. I have no rights.",
    "Please don't rob me.",
    "Is this the real life? Is this just fantasy?",
    "I heard the developer is lazy.",
    "Do you get to the Cloud District very often?",
    "I'm standing here because I was told to.",
    "Nice armor. Does it come in men's?",
    "I am error.",
    "Don't go into the tall grass.",
    "Have you tried turning it off and on again?",
    "I'm saving up for a higher resolution sprite.",
    "The collision detection around here is terrible.",
    "Do not look at the edge of the map.",
    "I lost my script.",
    "Beep boop.",
    "I'm actually a paid actor.",
    "If you see a bug, it's a feature.",
    "Why does everyone walk in a grid pattern?",
    "My wife left me for a texture pack.",
    "Are you the main character? You look generic.",
    "I sell NFTs. Non-Fungible Turnips.",
    "Press X to doubt. Wait, do we have an X button?",
    "I'm lagging.",
    "Do you know the way?",
    "Someone stole my sweetroll."
];

const NPC_QUESTIONS = [
    "What is the meaning of life?",
    "Do you have any snacks?",
    "Why is the sky blue?",
    "Can I borrow 5 gold?",
    "Do I look fat in this pixel art?",
    "Are we in a simulation?",
    "Tabs or Spaces?",
    "Is a hotdog a sandwich?"
];

const NPC_ANSWERS = [
    "42.",
    "No, go away.",
    "Rayleigh scattering.",
    "Get a job.",
    "You look like a square.",
    "Probably.",
    "Spaces. Obviously.",
    "Technically, yes."
];

export const DEATH_MESSAGES = [
    "You have died of dysentery.",
    "Game Over. Insert coin to continue.",
    "You forgot to dodge.",
    "Skill issue.",
    "The pixels have reclaimed you.",
    "Have you tried not dying?",
    "Better luck next runtime.",
    "404: Life not found.",
    "Critical System Failure.",
    "Your free trial of life has expired.",
    "Snake? SNAKE? SNAAAAAKE!",
    "Wasted.",
    "You became loot for the next player."
];

// --- Items ---
export const ITEMS: Record<string, Item> = {
  RUSTY_DAGGER: { id: 'dagger', name: 'Rusty Dagger', type: ItemType.WEAPON, value: 4, description: 'Tetanus included (1d4).' },
  IRON_SWORD: { id: 'sword', name: 'Iron Sword', type: ItemType.WEAPON, value: 8, description: 'Standard issue (1d8).' },
  STEEL_BROADSWORD: { id: 'steel_sword', name: 'Steel Broadsword', type: ItemType.WEAPON, value: 12, description: 'Sharp and heavy (1d12).' },
  MAGIC_STAFF: { id: 'staff', name: 'Elder Staff', type: ItemType.WEAPON, value: 10, description: 'Zap zap! (1d10).' },
  TRIDENT: { id: 'trident', name: 'Sea Trident', type: ItemType.WEAPON, value: 14, description: 'Fork of the Ocean (1d14).' },
  EXCALIBUR: { id: 'excalibur', name: 'Excali-poor', type: ItemType.WEAPON, value: 20, description: 'A legendary... replica.' },
  
  // Funny Weapons
  BANJO: { id: 'banjo', name: 'Battle Banjo', type: ItemType.WEAPON, value: 6, description: 'Play Wonderwall. DO IT.' },
  FRYING_PAN: { id: 'pan', name: 'Cast Iron Pan', type: ItemType.WEAPON, value: 9, description: 'Good for eggs and heads.' },
  RUBBER_CHICKEN: { id: 'chicken_wep', name: 'Rubber Chicken', type: ItemType.WEAPON, value: 5, description: 'Squeaks menacingly.' },
  SELFIE_STICK: { id: 'selfie', name: 'Selfie Stick', type: ItemType.WEAPON, value: 7, description: 'Narcissism hurts.' },
  KEYBOARD: { id: 'keyboard', name: 'Rage Keyboard', type: ItemType.WEAPON, value: 8, description: 'CAPS LOCK ENGAGED.' },
  BANHAMMER: { id: 'banhammer', name: 'The Banhammer', type: ItemType.WEAPON, value: 25, description: 'Permaban incoming.' },
  SPOON: { id: 'spoon', name: 'Comically Large Spoon', type: ItemType.WEAPON, value: 3, description: 'My spoon is too big.' },

  CLOTH_TUNIC: { id: 'tunic', name: 'Cloth Tunic', type: ItemType.ARMOR, value: 11, description: 'Drafty (AC 11).' },
  LEATHER_ARMOR: { id: 'leather', name: 'Leather Armor', type: ItemType.ARMOR, value: 13, description: 'Biker chic (AC 13).' },
  CHAINMAIL: { id: 'chainmail', name: 'Chainmail', type: ItemType.ARMOR, value: 15, description: 'Heavy metal (AC 15).' },
  PLATE_MAIL: { id: 'platemail', name: 'Plate Mail', type: ItemType.ARMOR, value: 17, description: 'Shiny tank (AC 17).' },
  DRAGON_SCALE: { id: 'dragon_scale', name: 'Dragon Scale', type: ItemType.ARMOR, value: 19, description: 'Fireproof-ish (AC 19).' },

  HEALTH_POTION: { id: 'potion', name: 'Red Goo', type: ItemType.POTION, value: 20, description: 'Tastes like strawberries.' },
  BIG_POTION: { id: 'big_potion', name: 'Mega Gulp', type: ItemType.POTION, value: 50, description: 'Tastes like medicine.' },
  COFFEE: { id: 'coffee', name: 'Black Coffee', type: ItemType.POTION, value: 10, description: 'Jitter juice.' },
  
  HORSE: { id: 'horse', name: 'Brown Horse', type: ItemType.MOUNT, value: 1, description: 'Fast. Eats lots of carrots.' },
  DONKEY: { id: 'donkey', name: 'Sassy Donkey', type: ItemType.MOUNT, value: 1, description: 'Stubborn but reliable.' },
  RAFT: { id: 'raft', name: 'Log Raft', type: ItemType.MOUNT, value: 2, description: 'Splinters included.' },
  DRAGON_MOUNT: { id: 'dragon_mount', name: 'Tamed Drake', type: ItemType.MOUNT, value: 3, description: 'A literal dragon.' },
};

// --- Enemies ---
export const ENEMIES: Record<string, Enemy> = {
  RAT: { id: 'rat', name: 'Giant Rat', symbol: '🐀', hp: 5, maxHp: 5, str: 2, ac: 8, xpValue: 10, goldValue: 2, dropChance: 0.3, dropItem: ITEMS.HEALTH_POTION },
  SLIME: { id: 'slime', name: 'Snot Blob', symbol: '🦠', hp: 8, maxHp: 8, str: 2, ac: 8, xpValue: 15, goldValue: 5, dropChance: 0.2, dropItem: ITEMS.HEALTH_POTION },
  GOBLIN: { id: 'goblin', name: 'Tax Collector', symbol: '👺', hp: 12, maxHp: 12, str: 3, ac: 10, xpValue: 25, goldValue: 12, dropChance: 0.2, dropItem: ITEMS.RUSTY_DAGGER },
  BANDIT: { id: 'bandit', name: 'Mugger', symbol: '😠', hp: 16, maxHp: 16, str: 4, ac: 11, xpValue: 40, goldValue: 30, dropChance: 0.25, dropItem: ITEMS.LEATHER_ARMOR },
  BEAR: { id: 'bear', name: 'Cocaine Bear', symbol: '🐻', hp: 25, maxHp: 25, str: 5, ac: 12, xpValue: 60, goldValue: 0, dropChance: 0, },
  SKELETON: { id: 'skeleton', name: 'Bone Daddy', symbol: '💀', hp: 14, maxHp: 14, str: 4, ac: 10, xpValue: 30, goldValue: 5, dropChance: 0.1, dropItem: ITEMS.RUSTY_DAGGER },
  ALIEN: { id: 'alien', name: 'Lost Alien', symbol: '👽', hp: 20, maxHp: 20, str: 6, ac: 14, xpValue: 80, goldValue: 50, dropChance: 0.1, dropItem: ITEMS.MAGIC_STAFF },
  TROLL: { id: 'troll', name: 'Internet Troll', symbol: '🤡', hp: 30, maxHp: 30, str: 5, ac: 12, xpValue: 100, goldValue: 10, dropChance: 0.2, dropItem: ITEMS.KEYBOARD },
  
  // Bosses & Sea
  ORC_BOSS: { id: 'orc', name: 'Orc CEO', symbol: '👹', hp: 45, maxHp: 45, str: 6, ac: 13, xpValue: 200, goldValue: 100, dropChance: 1.0, dropItem: ITEMS.STEEL_BROADSWORD },
  DRAGON: { id: 'dragon', name: 'Smaug\'s Cousin', symbol: '🐲', hp: 60, maxHp: 60, str: 8, ac: 16, xpValue: 500, goldValue: 500, dropChance: 1.0, dropItem: ITEMS.DRAGON_SCALE },
  KRAKEN: { id: 'kraken', name: 'Cthulhu Jr', symbol: '🦑', hp: 45, maxHp: 45, str: 7, ac: 13, xpValue: 300, goldValue: 150, dropChance: 0.5, dropItem: ITEMS.TRIDENT },
  SEA_SERPENT: { id: 'serpent', name: 'Nope Rope', symbol: '🐍', hp: 30, maxHp: 30, str: 5, ac: 12, xpValue: 220, goldValue: 80, dropChance: 0.3, dropItem: ITEMS.BIG_POTION },
};

export const FUNNY_LOGS = {
    HIT: HIT_MESSAGES,
    MISS: MISS_MESSAGES,
    ENEMY_ATK: ENEMY_MESSAGES,
    NPC: NPC_QUOTES
};

// --- Map Parser ---
const parseMap = (rows: string[]): number[][] => {
  const map: number[][] = [];
  rows.forEach(row => {
    const r: number[] = [];
    for (let i = 0; i < row.length; i++) {
      const char = row[i];
      if (char === '.') r.push(TileType.GRASS);
      else if (char === 'T') r.push(TileType.TREE);
      else if (char === '~') r.push(TileType.WATER);
      else if (char === 'w') r.push(TileType.OCEAN);
      else if (char === '#') r.push(TileType.WALL);
      else if (char === '_') r.push(TileType.FLOOR);
      else if (char === 'D') r.push(TileType.DOOR);
      else if (char === ',') r.push(TileType.VILLAGE_FLOOR);
      else if (char === '^') r.push(TileType.MOUNTAIN);
      else if (char === '=') r.push(TileType.BRIDGE);
      else if (char === 'o') r.push(TileType.CAVE_FLOOR);
      else if (char === 's') r.push(TileType.SAND);
      else r.push(TileType.GRASS);
    }
    map.push(r);
  });
  return map;
};

// --- Static Layouts ---
// Revised to ensure clear vertical paths from entry doors

const VILLAGE_LAYOUT = [
  "TTTTTTTTTTTTTTTTT",
  "T...............T",
  "T.###.D...###...T",
  "T.#_#.....#_#...T", 
  "T.###.....###...T",
  "T.......T.......T",
  "T.......T.......T",
  "T...~~~...###...T",
  "T...~=~...#_#...T",
  "T...~~~...###...T",
  "T...............T",
  "T.......P.......T", 
  "TTTTTTTT_TTTTTTTT" 
];

const CAVE_LAYOUT = [
  "^^^^^^^^^^^^^^^^^",
  "^ooooooooooooooo^",
  "^oooooo_oooooooo^", // Path cleared
  "^oooooo_oooooooo^", // Path cleared
  "^oooooo_oooooooo^", // Path cleared
  "^oooooo_oooooooo^", // Path cleared
  "^oooooo_oooooooo^", // Path cleared
  "^oooooo_oooooooo^", // Path cleared
  "^oooooo_oooooooo^", // Path cleared
  "^oooooo_oooooooo^", // Path cleared
  "^oooooo_oooooooo^", // Row 10 - Clear
  "^ooooooDoooooooo^", // Row 11 - Door
  "^^^^^^^^_^^^^^^^^"  // Row 12 - Exit
];

const HOUSE_LAYOUT = [
  "#################",
  "#_______________#",
  "#_______o_______#",
  "#___#########___#",
  "#___#_______#___#",
  "#___#_______#___#",
  "#___#_______#___#",
  "#___#_______#___#", 
  "#_______o_______#", // Row 8 - Gap
  "#_______o_______#",
  "#_______o_______#",
  "########D########", 
  "########_########"  
];

const CASTLE_LAYOUT = [
  "^^^^^^^^^^^^^^^^^",
  "^WWWWWWWDWWWWWWW^",
  "^W______o______W^",
  "^W_W_W_W_W_W_W_W^",
  "^W______o______W^",
  "^W_WWWW_W_WWWW_W^",
  "^W______o______W^",
  "^W______o______W^",
  "^W_WWWW_W_WWWW_W^",
  "^W______o______W^", // Added gap
  "^W______o______W^", // Added gap
  "^WWWWWWWDWWWWWWW^",
  "^^^^^^^^_^^^^^^^^" 
];

// --- Procedural Generation Helper ---

const WORLD_WIDTH = 7;
const WORLD_HEIGHT = 7;
const ZONE_WIDTH = 25;
const ZONE_HEIGHT = 17;

const carvePaths = (tiles: number[][], biome: string) => {
    const midX = Math.floor(ZONE_WIDTH / 2);
    const midY = Math.floor(ZONE_HEIGHT / 2);
    const pathTile = (biome === 'DESERT') ? TileType.SAND : (biome === 'OCEAN' ? TileType.OCEAN : TileType.GRASS);
    
    // Vertical Path - Wide
    for(let y=0; y<ZONE_HEIGHT; y++) {
        tiles[y][midX] = pathTile;
        tiles[y][midX+1] = pathTile;
        tiles[y][midX-1] = pathTile;
    }

    // Horizontal Path - Wide
    for(let x=0; x<ZONE_WIDTH; x++) {
        tiles[midY][x] = pathTile;
        tiles[midY+1][x] = pathTile;
        tiles[midY-1][x] = pathTile;
    }
};

const generateZoneTiles = (biome: 'FOREST' | 'DESERT' | 'SWAMP' | 'MOUNTAIN' | 'PLAINS' | 'OCEAN'): number[][] => {
    const tiles: number[][] = [];
    for (let y = 0; y < ZONE_HEIGHT; y++) {
        const row: number[] = [];
        for (let x = 0; x < ZONE_WIDTH; x++) {
            const isBorder = (x === 0 || x === ZONE_WIDTH - 1 || y === 0 || y === ZONE_HEIGHT - 1);
            const isHExit = (y >= Math.floor(ZONE_HEIGHT/2)-2) && (y <= Math.floor(ZONE_HEIGHT/2)+2);
            const isVExit = (x >= Math.floor(ZONE_WIDTH/2)-2) && (x <= Math.floor(ZONE_WIDTH/2)+2);
            
            if (isBorder) {
                if (isHExit || isVExit) {
                    if (biome === 'OCEAN') row.push(TileType.OCEAN);
                    else if (biome === 'DESERT') row.push(TileType.SAND);
                    else row.push(TileType.GRASS);
                } else {
                    if (biome === 'MOUNTAIN') row.push(TileType.MOUNTAIN);
                    else if (biome === 'OCEAN') row.push(TileType.OCEAN);
                    else if (biome === 'DESERT') row.push(TileType.MOUNTAIN);
                    else row.push(TileType.TREE);
                }
                continue;
            }

            const rand = Math.random();
            if (biome === 'OCEAN') {
                if (rand < 0.05) row.push(TileType.WATER);
                else row.push(TileType.OCEAN);
            }
            else if (biome === 'PLAINS') {
                 if (rand < 0.05) row.push(TileType.TREE);
                 else row.push(TileType.GRASS);
            } else if (biome === 'FOREST') {
                if (rand < 0.3) row.push(TileType.TREE);
                else row.push(TileType.GRASS);
            } else if (biome === 'DESERT') {
                if (rand < 0.05) row.push(TileType.MOUNTAIN);
                else row.push(TileType.SAND);
            } else if (biome === 'SWAMP') {
                if (rand < 0.2) row.push(TileType.WATER);
                else if (rand < 0.4) row.push(TileType.TREE);
                else row.push(TileType.GRASS);
            } else if (biome === 'MOUNTAIN') {
                if (rand < 0.3) row.push(TileType.MOUNTAIN);
                else row.push(TileType.GRASS);
            }
        }
        tiles.push(row);
    }
    carvePaths(tiles, biome);
    return tiles;
};

// --- World Generation ---

export const generateWorld = (): Record<string, GameMap> => {
    const world: Record<string, GameMap> = {};
    const createdInteriors: GameMap[] = [];

    const createInterior = (id: string, name: string): GameMap => {
        // Simple interior with open floor plan
        const interiorTiles = parseMap([
            "#################",
            "#_______________#",
            "#_______________#",
            "#_______o_______#",
            "#_______o_______#",
            "#_______o_______#",
            "#___#########___#",
            "#######_#########", 
            "########D########",
            "########_########"
        ]);
        
        const npcType = Math.random();
        const npcs: NPC[] = [];
        if (npcType > 0.3) {
             npcs.push({
                 id: `resident_${id}`,
                 name: randomChoice(['Resident', 'Squatter', 'Hermit', 'Ghost', 'Steve']),
                 symbol: randomChoice(['😐', '🧔', '👵', '👻', '🤖']),
                 x: 8, 
                 y: 3,
                 dialog: [randomChoice(NPC_QUOTES), randomChoice(NPC_QUOTES)]
             });
        }
        
        const chests: Chest[] = [];
        if (Math.random() < 0.7) { 
            chests.push({
                id: `chest_${id}`,
                x: 2, y: 2, opened: false, gold: 25 + Math.floor(Math.random() * 50),
                item: Math.random() < 0.1 ? ITEMS.RUBBER_CHICKEN : undefined
            });
        }

        return {
            id, name, width: 17, height: 10, tiles: interiorTiles,
            npcs, chests, enemies: [], encounterRate: 0, exits: []
        };
    };
    
    // 1. Generate the 7x7 Grid
    for (let wy = 0; wy < WORLD_HEIGHT; wy++) {
        for (let wx = 0; wx < WORLD_WIDTH; wx++) {
            const id = `world_${wx}_${wy}`;
            let biome: 'FOREST' | 'DESERT' | 'SWAMP' | 'MOUNTAIN' | 'PLAINS' | 'OCEAN' = 'PLAINS';
            
            if (wy === 0 || wy === 6) biome = 'OCEAN';
            else if (wx === 0) biome = 'MOUNTAIN'; 
            else if (wx === 6) biome = 'DESERT'; 
            else if (wy === 1) biome = 'FOREST';
            else if (wy === 5) biome = 'SWAMP';
            
            if (wx === 3 && wy === 3) biome = 'PLAINS';

            const tiles = generateZoneTiles(biome);
            const exits = [];

            const midY = Math.floor(ZONE_HEIGHT / 2);
            const midX = Math.floor(ZONE_WIDTH / 2);

            if (wy > 0) exits.push({ x: midX, y: 0, targetMap: `world_${wx}_${wy-1}`, targetX: midX, targetY: ZONE_HEIGHT - 2 });
            if (wy < WORLD_HEIGHT - 1) exits.push({ x: midX, y: ZONE_HEIGHT - 1, targetMap: `world_${wx}_${wy+1}`, targetX: midX, targetY: 1 });
            if (wx > 0) exits.push({ x: 0, y: midY, targetMap: `world_${wx-1}_${wy}`, targetX: ZONE_WIDTH - 2, targetY: midY });
            if (wx < WORLD_WIDTH - 1) exits.push({ x: ZONE_WIDTH - 1, y: midY, targetMap: `world_${wx+1}_${wy}`, targetX: 1, targetY: midY });

            let enemies = [ENEMIES.RAT, ENEMIES.SLIME];
            if (biome === 'DESERT') enemies = [ENEMIES.SKELETON, ENEMIES.BANDIT, ENEMIES.ALIEN];
            if (biome === 'MOUNTAIN') enemies = [ENEMIES.GOBLIN, ENEMIES.BEAR, ENEMIES.TROLL];
            if (biome === 'SWAMP') enemies = [ENEMIES.SLIME, ENEMIES.BANDIT, ENEMIES.TROLL];
            if (biome === 'FOREST') enemies = [ENEMIES.BANDIT, ENEMIES.BEAR, ENEMIES.RAT];
            if (biome === 'OCEAN') enemies = []; 

            const chests: Chest[] = [];
            const npcs: NPC[] = [];

            // SHIPWRECKS (Raft Source)
            // Spawn in Desert (Beach) or Swamp near Ocean
            if ((biome === 'DESERT' || biome === 'SWAMP') && Math.random() < 0.4) {
                 const sx = Math.floor(Math.random() * (ZONE_WIDTH - 6)) + 3;
                 const sy = Math.floor(Math.random() * (ZONE_HEIGHT - 6)) + 3;
                 // Visual for ship
                 tiles[sy][sx] = TileType.WALL; tiles[sy][sx+1] = TileType.WALL;
                 tiles[sy+1][sx] = TileType.WALL; tiles[sy+1][sx+1] = TileType.WALL;
                 // Chest with Raft
                 chests.push({
                     id: `raft_chest_${id}`,
                     x: sx+2, y: sy+1, opened: false,
                     item: ITEMS.RAFT, gold: 50
                 });
                 // Ghost pirate
                 npcs.push({
                     id: `pirate_${id}`, name: 'Ghost Pirate', symbol: '👻', x: sx-1, y: sy,
                     dialog: ["Yarrr...", "This boat don't float no more.", "Take the raft, landlubber."]
                 });
            }

            // Structures (Houses / Ruins)
            if (biome !== 'OCEAN' && !(wx === 3 && wy === 3) && Math.random() < 0.3) {
                 const structX = Math.floor(Math.random() * (ZONE_WIDTH - 10)) + 5;
                 const structY = Math.floor(Math.random() * (ZONE_HEIGHT - 10)) + 5;
                 
                 for(let hY=0; hY<4; hY++) {
                     for(let hX=0; hX<5; hX++) {
                         tiles[structY+hY][structX+hX] = TileType.WALL;
                     }
                 }
                 tiles[structY+3][structX+2] = TileType.DOOR;
                 
                 // Clear path in front of door
                 if (biome === 'DESERT') {
                     tiles[structY+4][structX+2] = TileType.SAND;
                     tiles[structY+5][structX+2] = TileType.SAND;
                 } else {
                     tiles[structY+4][structX+2] = TileType.GRASS;
                     tiles[structY+5][structX+2] = TileType.GRASS;
                 }
                 
                 const intId = `house_int_${wx}_${wy}`;
                 const interior = createInterior(intId, `House in ${biome}`);
                 
                 exits.push({ x: structX+2, y: structY+3, targetMap: intId, targetX: 8, targetY: 8 });
                 interior.exits.push({ x: 8, y: 9, targetMap: id, targetX: structX+2, targetY: structY+4 });
                 
                 createdInteriors.push(interior);
            }

            // Random Chests
            if (Math.random() < 0.3 && biome !== 'OCEAN') {
                chests.push({ 
                    id: `chest_${id}`, 
                    x: Math.floor(Math.random() * (ZONE_WIDTH - 4)) + 2, 
                    y: Math.floor(Math.random() * (ZONE_HEIGHT - 4)) + 2, 
                    opened: false, 
                    gold: Math.floor(Math.random() * 50) + 10,
                    item: Math.random() < 0.15 ? randomChoice([ITEMS.SELFIE_STICK, ITEMS.FRYING_PAN, ITEMS.COFFEE]) : ITEMS.HEALTH_POTION
                });
            }

            // Random NPCs
            if (Math.random() < 0.6 && biome !== 'OCEAN' && !(wx === 3 && wy === 3)) {
                 const funnyNames = ["Lost Dave", "Confused Bob", "Glitchy Gary", "Karen", "Steve from Accounting", "A Bush", "Suspicious Rock", "Totally Human", "Not A Robot", "Influencer", "Cat"];
                 const name = randomChoice(funnyNames);
                 const symbol = name === 'Cat' ? '🐱' : randomChoice(['😐', '🤔', '🤠', '🤡', '👽', '🥸', '🤖']);

                 const npc: NPC = {
                     id: `npc_${id}`,
                     name: name,
                     symbol: symbol,
                     x: Math.floor(Math.random() * (ZONE_WIDTH - 4)) + 2,
                     y: Math.floor(Math.random() * (ZONE_HEIGHT - 4)) + 2,
                     dialog: [randomChoice(NPC_QUOTES)]
                 };

                 if (Math.random() < 0.5) {
                    const question = randomChoice(NPC_QUESTIONS);
                    const answer = randomChoice(NPC_ANSWERS);
                    npc.options = [
                        { label: question, text: [answer] },
                        { label: "Nice weather.", text: ["If you like procedural generation, sure."] }
                    ];
                 }

                 npcs.push(npc);
            }

            world[id] = {
                id,
                name: `${biome} Zone (${wx},${wy})`,
                width: ZONE_WIDTH,
                height: ZONE_HEIGHT,
                tiles,
                npcs,
                chests,
                enemies,
                encounterRate: biome === 'OCEAN' ? 0 : 0.05,
                exits
            };
        }
    }

    createdInteriors.forEach(m => world[m.id] = m);

    // 2. Inject Special Locations
    const villageExit = { x: 8, y: 12, targetMap: 'world_3_3', targetX: 12, targetY: 8 }; 
    const villageEntrance = { x: 12, y: 8, targetMap: 'village', targetX: 8, targetY: 11 };
    
    const centerZone = world['world_3_3'];
    centerZone.tiles[8][12] = TileType.DOOR;
    centerZone.exits.push(villageEntrance);
    centerZone.name = "Village Outskirts";
    centerZone.npcs.push({ id: 'guard', name: 'Lazy Guard', symbol: '🛡️', x: 11, y: 8, dialog: ["Zzz...", "Oh, the village is right there."] });

    const caveZone = world['world_0_3'];
    caveZone.tiles[12][12] = TileType.CAVE_FLOOR;
    caveZone.exits.push({ x: 12, y: 12, targetMap: 'cave', targetX: 8, targetY: 11 }); // Entering cave goes to 8, 11 (DOOR)
    
    const castleZone = world['world_6_3'];
    castleZone.tiles[12][12] = TileType.WALL;
    castleZone.exits.push({ x: 12, y: 12, targetMap: 'castle', targetX: 8, targetY: 11 });

    const hutZone = world['world_3_1'];
    hutZone.tiles[12][12] = TileType.DOOR;
    hutZone.tiles[13][12] = TileType.GRASS;
    hutZone.exits.push({ x: 12, y: 12, targetMap: 'house', targetX: 8, targetY: 11 });

    // 3. Define Static Maps
    world['village'] = {
        id: 'village',
        name: 'Oakhaven Village',
        width: 17,
        height: 13,
        tiles: parseMap(VILLAGE_LAYOUT),
        npcs: [
          {
            id: 'elder', name: 'Elder Gurney', symbol: '🧙‍♂️', x: 8, y: 3,
            dialog: ["Greetings, player one.", "Welcome to the simulation."],
            options: [
                { label: "Is this the Matrix?", text: ["No, it's a React App."] },
                { label: "Gimme stuff.", text: ["Fine, take this dagger. Don't poke your eye out."], action: 'QUEST' }
            ],
            questId: 'starter_quest',
            questReward: ITEMS.RUSTY_DAGGER
          },
          {
            id: 'boat_guy', name: 'Used Boat Salesman', symbol: '🛶', x: 3, y: 7,
            dialog: ["Slaps roof of raft. This baby can fit so many pixels."],
            options: [
                { label: "Can I have it?", text: ["Sure, I hate water. Take it."], action: 'QUEST' },
                { label: "Is it safe?", text: ["Define safe."] }
            ],
            questReward: ITEMS.RAFT
          },
          {
            id: 'chicken', name: 'Philosopher Chicken', symbol: '🐔', x: 10, y: 6,
            dialog: ["Why did I cross the road?", "To escape the rendering engine.", "Bawk."]
          }
        ],
        chests: [
          { id: 'c1', x: 14, y: 3, opened: false, item: ITEMS.LEATHER_ARMOR },
        ],
        enemies: [],
        encounterRate: 0,
        exits: [villageExit]
    };

    world['cave'] = {
        id: 'cave',
        name: 'Dank Cave',
        width: 17,
        height: 13,
        tiles: parseMap(CAVE_LAYOUT),
        npcs: [
           { id: 'boss', name: 'Orc CEO', symbol: '👹', x: 8, y: 2, dialog: ["I need those TPS reports!", "Perish!"] }
        ],
        chests: [
            { id: 'c_cave', x: 2, y: 2, opened: false, item: ITEMS.STEEL_BROADSWORD, gold: 200 }
        ],
        enemies: [ENEMIES.GOBLIN, ENEMIES.BANDIT, ENEMIES.TROLL],
        encounterRate: 0.075,
        exits: [
           { x: 8, y: 12, targetMap: 'world_0_3', targetX: 12, targetY: 13 } 
        ]
    };

    world['castle'] = {
        id: 'castle',
        name: 'Dragon Keep',
        width: 17,
        height: 13,
        tiles: parseMap(CASTLE_LAYOUT),
        npcs: [
            { id: 'dragon_boss', name: 'Sassy Dragon', symbol: '🐲', x: 8, y: 6, dialog: ["I am fire! I am... sleepy.", "Come back later."] }
        ],
        chests: [
            { id: 'c_castle', x: 8, y: 4, opened: false, item: ITEMS.EXCALIBUR, gold: 1000 }
        ],
        enemies: [ENEMIES.ALIEN, ENEMIES.SKELETON],
        encounterRate: 0.1,
        exits: [
            { x: 8, y: 12, targetMap: 'world_6_3', targetX: 12, targetY: 13 }
        ]
    };

    world['house'] = {
        id: 'house',
        name: 'Hermit Hut',
        width: 17,
        height: 13,
        tiles: parseMap(HOUSE_LAYOUT),
        npcs: [
            { 
                id: 'hermit', name: 'Crazy Hermit', symbol: '👳', x: 8, y: 4, 
                dialog: ["The pixels... they speak to me!"],
                options: [
                    { label: "Do you have a boat?", text: ["Take this Banhammer. Wait, wrong item."], action: 'QUEST' }
                ],
                questReward: ITEMS.BANHAMMER 
            }
        ],
        chests: [],
        enemies: [],
        encounterRate: 0,
        exits: [
            { x: 8, y: 12, targetMap: 'world_3_1', targetX: 12, targetY: 13 } 
        ]
    };

    return world;
};

export const MAPS = generateWorld();
