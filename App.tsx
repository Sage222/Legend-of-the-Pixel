
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameState, TileType, Player, GameMap, Item, ItemType, Enemy, NPC, Chest, DialogOption } from './types';
import { MAPS, ITEMS, ENEMIES, FUNNY_LOGS, generateWorld, DEATH_MESSAGES } from './constants';
import { roll, clamp, randomChoice, sfx } from './utils';
import { MapRenderer } from './components/GameMap';
import { DPad } from './components/Controls';
import { Heart, Shield, Sword, ChevronRight, MessageSquare, Briefcase, Footprints, Skull, Crown, Droplet, RefreshCw, Shirt, HelpCircle } from 'lucide-react';

const getInitialPlayer = (): Player => ({
  hp: 40,
  maxHp: 40,
  str: 14,
  ac: 10, 
  xp: 0,
  level: 1,
  gold: 0,
  x: 8,
  y: 6,
  inventory: [ITEMS.HEALTH_POTION],
  equippedWeapon: ITEMS.RUSTY_DAGGER,
  equippedArmor: ITEMS.CLOTH_TUNIC,
  mount: null,
  quests: {}
});

export default function App() {
  const [gameState, setGameState] = useState<GameState>(GameState.START_SCREEN);
  const [player, setPlayer] = useState<Player>(getInitialPlayer());
  const [mapsState, setMapsState] = useState<Record<string, GameMap>>(MAPS); 
  const [currentMapKey, setCurrentMapKey] = useState<string>('village');
  const [logs, setLogs] = useState<string[]>(["Welcome to the Infinite Lands.", "Explore carefully."]);
  const [deathMsg, setDeathMsg] = useState("");
  
  const [dialogState, setDialogState] = useState<{ 
    npc: NPC; 
    step: 'OPTIONS' | 'TEXT';
    currentText: string[]; 
    textIndex: number 
  } | null>(null);

  const [battleState, setBattleState] = useState<{ enemy: Enemy; log: string[]; turn: 'PLAYER' | 'ENEMY' } | null>(null);
  const [showInventory, setShowInventory] = useState(false);
  const [showStats, setShowStats] = useState(false);

  const logsEndRef = useRef<HTMLDivElement>(null);

  // --- Reset if map data structure changed ---
  useEffect(() => {
     const savedVersion = localStorage.getItem('map_version');
     const currentVersion = '2.1'; // Increment this when changing map layouts significantly
     if (savedVersion !== currentVersion) {
         setMapsState(generateWorld());
         setPlayer(getInitialPlayer());
         setCurrentMapKey('village');
         localStorage.setItem('map_version', currentVersion);
     }
  }, []);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs, battleState?.log]);

  useEffect(() => {
      if (gameState === GameState.GAME_OVER && !deathMsg) {
          setDeathMsg(randomChoice(DEATH_MESSAGES));
          sfx.playHit(); // Sad noise
      }
  }, [gameState]);

  const addLog = (msg: string) => {
    setLogs(prev => [...prev.slice(-4), msg]);
  };

  const getCurrentMap = (): GameMap => mapsState[currentMapKey];

  const getPlayerStats = () => {
      let ac = 10;
      if (player.equippedArmor) ac = player.equippedArmor.value;
      if (player.mount) ac += 1;

      let dmgBonus = 0;
      dmgBonus += Math.floor((player.str - 10) / 2);

      return { ac, dmgBonus };
  };

  const handleRestart = () => {
      // Soft reset
      setMapsState(generateWorld());
      setPlayer(getInitialPlayer());
      setGameState(GameState.ROAMING);
      setCurrentMapKey('village');
      setLogs(["New game started.", "Good luck.", "You'll need it."]);
      setDeathMsg("");
      setBattleState(null);
      setDialogState(null);
      sfx.playWin();
  };

  const handleMove = useCallback((dx: number, dy: number) => {
    if (gameState !== GameState.ROAMING) return;
    
    const map = getCurrentMap();
    const newX = player.x + dx;
    const newY = player.y + dy;

    // Boundary check
    if (newX < 0 || newX >= map.width || newY < 0 || newY >= map.height) return;

    // Tile collision
    const tile = map.tiles[newY][newX];
    const BLOCKED_TILES = [TileType.WALL, TileType.TREE, TileType.MOUNTAIN];
    const WATER_TILES = [TileType.WATER, TileType.OCEAN];

    const isWater = WATER_TILES.includes(tile);
    const hasRaft = player.inventory.some(i => i.id === 'raft') || player.equippedWeapon?.id === 'raft' || player.mount?.id === 'raft';
    const isRidingRaft = player.mount?.id === 'raft';

    if (BLOCKED_TILES.includes(tile) && tile !== TileType.BRIDGE && tile !== TileType.DOOR && tile !== TileType.CAVE_FLOOR) {
      sfx.playBump();
      return; 
    }

    if (isWater) {
        if (!isRidingRaft) {
            if (hasRaft) {
                setPlayer(p => ({ ...p, mount: ITEMS.RAFT, x: newX, y: newY }));
                addLog("Deployed raft.");
                sfx.playUi();
                return;
            } else if (tile === TileType.BRIDGE) {
                // Bridge ok
            } else {
                addLog("Need a boat!");
                sfx.playBump();
                return;
            }
        }
    } else {
        if (isRidingRaft && tile !== TileType.BRIDGE) {
             setPlayer(p => ({ ...p, mount: null, x: newX, y: newY }));
             addLog("Landed.");
             return;
        }
    }

    const npc = map.npcs.find(n => n.x === newX && n.y === newY);
    if (npc) {
      if (npc.id.includes('boss')) {
         const bossId = npc.id === 'boss' ? 'ORC_BOSS' : 'DRAGON';
         startBattle(bossId === 'ORC_BOSS' ? ENEMIES.ORC_BOSS : ENEMIES.DRAGON);
         return;
      }
      startDialog(npc);
      return;
    }

    const exit = map.exits.find(e => e.x === newX && e.y === newY);
    if (exit) {
      // PREVENT STUCK IN WATER BUG
      // Check if the destination map's entry tile is water
      const targetMap = mapsState[exit.targetMap];
      if (targetMap) {
          const targetTile = targetMap.tiles[exit.targetY][exit.targetX];
          const isTargetWater = [TileType.WATER, TileType.OCEAN].includes(targetTile);
          if (isTargetWater && !hasRaft) {
              addLog("Deep waters ahead! Need a raft.");
              sfx.playBump();
              return;
          }
      }

      setCurrentMapKey(exit.targetMap);
      setPlayer(p => ({ ...p, x: exit.targetX, y: exit.targetY }));
      addLog(`Entering ${exit.targetMap.includes('house_int') ? 'Building' : exit.targetMap}...`);
      sfx.playUi();
      return;
    }

    sfx.playWalk();
    setPlayer(p => ({ ...p, x: newX, y: newY }));

    let rate = map.encounterRate;
    if (player.mount) rate = rate * 0.5;

    if (isWater && isRidingRaft && Math.random() < 0.05) {
        const seaEnemies = [ENEMIES.SEA_SERPENT, ENEMIES.KRAKEN];
        const enemy = randomChoice(seaEnemies);
        startBattle({...enemy});
        return;
    }

    if (rate > 0 && Math.random() < rate) {
      const enemyTemplate = randomChoice(map.enemies);
      startBattle({ ...enemyTemplate });
    }

  }, [gameState, player, currentMapKey, mapsState]);

  const handleInteract = useCallback(() => {
    if (gameState === GameState.ROAMING) {
        const map = getCurrentMap();
        const neighbors = [
            { x: player.x, y: player.y },
            { x: player.x+1, y: player.y },
            { x: player.x-1, y: player.y },
            { x: player.x, y: player.y+1 },
            { x: player.x, y: player.y-1 },
        ];

        let actionTaken = false;

        for (const n of neighbors) {
            const chestIndex = map.chests.findIndex(c => c.x === n.x && c.y === n.y);
            if (chestIndex > -1) {
                const chest = map.chests[chestIndex];
                if (!chest.opened) {
                    const newChests = [...map.chests];
                    newChests[chestIndex] = { ...chest, opened: true };
                    
                    setMapsState(prev => ({
                        ...prev,
                        [currentMapKey]: { ...prev[currentMapKey], chests: newChests }
                    }));

                    let msg = "Loot: ";
                    if (chest.item) {
                        setPlayer(p => ({ ...p, inventory: [...p.inventory, chest.item!] }));
                        msg += chest.item.name;
                    }
                    if (chest.gold) {
                        setPlayer(p => ({ ...p, gold: p.gold + chest.gold }));
                        msg += chest.item ? ` & ${chest.gold}g` : `${chest.gold}g`;
                    }
                    if (!chest.item && !chest.gold) msg += "Dust.";
                    
                    addLog(msg);
                    sfx.playWin();
                    actionTaken = true;
                    break;
                }
            }

            const neighborNPC = map.npcs.find(npc => npc.x === n.x && npc.y === n.y);
            if (neighborNPC) {
               if (neighborNPC.id.includes('boss')) {
                   const bossId = neighborNPC.id.includes('dragon') ? ENEMIES.DRAGON : ENEMIES.ORC_BOSS;
                   startBattle(bossId);
                   actionTaken = true;
                   break;
               } else {
                   startDialog(neighborNPC);
                   actionTaken = true;
                   break;
               }
            }
        }

        if (!actionTaken) {
            if (gameState === GameState.DIALOG) advanceDialog();
            else {
                addLog(randomChoice(FUNNY_LOGS.MISS)); 
            }
        }

    } else if (gameState === GameState.DIALOG) {
        advanceDialog();
    }
  }, [gameState, player, currentMapKey, mapsState]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState === GameState.BATTLE) return;
      
      switch(e.key) {
        case 'ArrowUp': 
        case 'w': case 'W': handleMove(0, -1); break;
        case 'ArrowDown':
        case 's': case 'S': handleMove(0, 1); break;
        case 'ArrowLeft':
        case 'a': case 'A': handleMove(-1, 0); break;
        case 'ArrowRight':
        case 'd': case 'D': handleMove(1, 0); break;
        case 'Enter': 
        case ' ': handleInteract(); break;
        case 'i': setShowInventory(prev => !prev); sfx.playUi(); break;
        case 'c': setShowStats(prev => !prev); sfx.playUi(); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleMove, handleInteract, gameState]);

  const startDialog = (npc: NPC) => {
    setGameState(GameState.DIALOG);
    sfx.playUi();
    
    if (npc.options && npc.options.length > 0) {
        setDialogState({ npc, step: 'OPTIONS', currentText: npc.dialog, textIndex: 0 });
    } else {
        setDialogState({ npc, step: 'TEXT', currentText: npc.dialog, textIndex: 0 });
    }
  };

  const selectDialogOption = (option: DialogOption) => {
      sfx.playUi();
      if (option.action === 'HEAL') {
          setPlayer(p => ({ ...p, hp: p.maxHp }));
          addLog("Fully healed!");
          sfx.playWin();
      }
      if (option.action === 'QUEST') {
           const npc = dialogState!.npc;
           if (npc.questReward && !player.inventory.some(i => i.id === npc.questReward?.id)) {
               setPlayer(p => ({...p, inventory: [...p.inventory, npc.questReward!]}));
               addLog(`Got ${npc.questReward!.name}!`);
               sfx.playWin();
           }
      }

      setDialogState(prev => ({ ...prev!, step: 'TEXT', currentText: option.text, textIndex: 0 }));
  };

  const advanceDialog = () => {
    if (!dialogState) return;
    sfx.playUi();

    if (dialogState.step === 'OPTIONS') {
        if (dialogState.textIndex < dialogState.currentText.length - 1) {
            setDialogState(prev => ({ ...prev!, textIndex: prev!.textIndex + 1 }));
        }
        return; 
    }

    if (dialogState.step === 'TEXT') {
        if (dialogState.textIndex < dialogState.currentText.length - 1) {
             setDialogState(prev => ({ ...prev!, textIndex: prev!.textIndex + 1 }));
        } else {
            if (dialogState.npc.options && dialogState.npc.options.length > 0) {
                setDialogState(prev => ({ ...prev!, step: 'OPTIONS', currentText: dialogState.npc.dialog, textIndex: 0 }));
            } else {
                setGameState(GameState.ROAMING);
                setDialogState(null);
            }
        }
    }
  };

  const equipItem = (item: Item, indexFromInventory: number) => {
      let newInv = [...player.inventory];
      let oldEquip: Item | null = null;

      if (item.type === ItemType.WEAPON) {
          oldEquip = player.equippedWeapon;
          setPlayer(p => ({ ...p, equippedWeapon: item }));
      } else if (item.type === ItemType.ARMOR) {
          oldEquip = player.equippedArmor;
          setPlayer(p => ({ ...p, equippedArmor: item }));
      } else if (item.type === ItemType.MOUNT) {
          oldEquip = player.mount;
          setPlayer(p => ({ ...p, mount: item }));
      }

      if (indexFromInventory > -1) newInv.splice(indexFromInventory, 1);
      if (oldEquip) newInv.push(oldEquip);
      
      setPlayer(p => ({ ...p, inventory: newInv }));
      addLog(`Equipped ${item.name}.`);
      sfx.playUi();
  };

  const unequipItem = (type: 'WEAPON' | 'ARMOR' | 'MOUNT') => {
      let itemToUnequip: Item | null = null;
      if (type === 'WEAPON') itemToUnequip = player.equippedWeapon;
      if (type === 'ARMOR') itemToUnequip = player.equippedArmor;
      if (type === 'MOUNT') itemToUnequip = player.mount;

      if (itemToUnequip) {
          setPlayer(p => ({
              ...p,
              inventory: [...p.inventory, itemToUnequip!],
              equippedWeapon: type === 'WEAPON' ? null : p.equippedWeapon,
              equippedArmor: type === 'ARMOR' ? null : p.equippedArmor,
              mount: type === 'MOUNT' ? null : p.mount,
          }));
          addLog(`Unequipped ${itemToUnequip.name}.`);
          sfx.playUi();
      }
  };

  const startBattle = (enemy: Enemy) => {
    setGameState(GameState.BATTLE);
    sfx.playAttack();
    setBattleState({
      enemy: { ...enemy }, 
      log: [`${enemy.name} wants to fight!`],
      turn: 'PLAYER'
    });
  };

  const battleAction = (action: 'ATTACK' | 'RUN' | 'HEAL') => {
    if (!battleState) return;
    sfx.playUi();

    if (action === 'RUN') {
      let chance = 0.5;
      if (player.mount) chance = 0.8; 
      
      if (Math.random() < chance) {
        addLog("Escaped safely.");
        setGameState(GameState.ROAMING);
        setBattleState(null);
      } else {
        setBattleState(prev => ({ ...prev!, log: [...prev!.log, "Failed to run!"] }));
        enemyTurn(battleState.enemy);
      }
      return;
    }

    if (action === 'HEAL') {
      const potionIdx = player.inventory.findIndex(i => i.type === ItemType.POTION);
      if (potionIdx > -1) {
        const potion = player.inventory[potionIdx];
        const healAmt = potion.value;
        setPlayer(p => {
            const newInv = [...p.inventory];
            newInv.splice(potionIdx, 1);
            return { ...p, hp: Math.min(p.hp + healAmt, p.maxHp), inventory: newInv };
        });
        sfx.playWin();
        setBattleState(prev => ({ ...prev!, log: [...prev!.log, `Glug glug. (+${healAmt} HP)`] }));
        enemyTurn(battleState.enemy);
      } else {
        setBattleState(prev => ({ ...prev!, log: [...prev!.log, "No potions!"] }));
      }
      return;
    }

    if (action === 'ATTACK') {
      const stats = getPlayerStats();
      const hitRoll = roll(20) + stats.dmgBonus;
      const targetAC = battleState.enemy.ac;
      
      let newLog = [...battleState.log];
      let newEnemy = { ...battleState.enemy };
      
      if (hitRoll >= targetAC) {
        const weaponDmg = player.equippedWeapon ? player.equippedWeapon.value : 2; 
        const isCrit = hitRoll - stats.dmgBonus === 20;
        let dmg = roll(weaponDmg) + stats.dmgBonus;
        if (isCrit) dmg = dmg * 2;

        newEnemy.hp -= dmg;
        sfx.playAttack();
        newLog.push(`${randomChoice(FUNNY_LOGS.HIT)} (${dmg} dmg)`);
      } else {
        sfx.playBump();
        newLog.push(randomChoice(FUNNY_LOGS.MISS));
      }

      setBattleState({ ...battleState, enemy: newEnemy, log: newLog });

      if (newEnemy.hp <= 0) {
        winBattle(newEnemy);
      } else {
        setTimeout(() => enemyTurn(newEnemy), 800);
      }
    }
  };

  const enemyTurn = (currentEnemy: Enemy) => {
    const stats = getPlayerStats();
    const hitRoll = roll(20) + Math.floor(currentEnemy.str / 2);
    const targetAC = stats.ac;

    let dmgMsg = "";
    if (hitRoll >= targetAC) {
        const baseDmg = roll(4); 
        const strBonus = Math.floor(currentEnemy.str / 3);
        const dmg = Math.max(1, baseDmg + strBonus); 
        
        setPlayer(p => ({ ...p, hp: Math.max(0, p.hp - dmg) }));
        sfx.playHit();
        dmgMsg = `${randomChoice(FUNNY_LOGS.ENEMY_ATK)} (${dmg} dmg)`;
    } else {
        dmgMsg = `${currentEnemy.name} missed!`;
    }

    setBattleState(prev => {
        if (!prev) return null;
        return {
            ...prev,
            turn: 'PLAYER',
            log: [...prev.log, dmgMsg]
        };
    });
  };

  const winBattle = (enemy: Enemy) => {
    const xpGain = enemy.xpValue;
    const goldGain = enemy.goldValue;
    
    let newInv = [...player.inventory];
    let lootMsg = "";
    if (Math.random() < enemy.dropChance && enemy.dropItem) {
        newInv.push(enemy.dropItem);
        lootMsg = ` Dropped ${enemy.dropItem.name}!`;
    }

    let newLvl = player.level;
    let newMaxHp = player.maxHp;
    let newStr = player.str;
    if (player.xp + xpGain >= player.level * 50) {
        newLvl++;
        newMaxHp += 5;
        newStr += 1;
        lootMsg += " LEVEL UP!";
        sfx.playWin();
    }

    setPlayer(p => ({
        ...p,
        xp: p.xp + xpGain,
        gold: p.gold + goldGain,
        inventory: newInv,
        level: newLvl,
        maxHp: newMaxHp,
        str: newStr,
        hp: p.hp, 
    }));

    addLog(`Won! +${xpGain}XP, +${goldGain}g.${lootMsg}`);
    sfx.playWin();
    setGameState(GameState.ROAMING);
    setBattleState(null);
  };

  if (player.hp <= 0 && gameState !== GameState.GAME_OVER) {
    setGameState(GameState.GAME_OVER);
  }

  if (gameState === GameState.START_SCREEN) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-slate-950 text-emerald-500 font-mono p-4 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-900 to-slate-950">
        <h1 className="text-4xl md:text-6xl mb-4 font-bold tracking-tighter text-center drop-shadow-[0_0_15px_rgba(16,185,129,0.5)]">LEGEND OF THE PIXEL</h1>
        <div className="text-xl mb-4 text-emerald-700 font-bold">MEGA WORLD EDITION</div>
        <div className="text-8xl mb-8 animate-bounce">⚔️</div>
        <button 
          onClick={() => { setGameState(GameState.ROAMING); sfx.playWin(); }}
          className="px-8 py-3 bg-emerald-700 text-white font-bold rounded shadow-[0_0_20px_rgba(5,150,105,0.4)] hover:bg-emerald-600 transition-all transform hover:scale-105"
        >
          START GAME
        </button>
      </div>
    );
  }

  if (gameState === GameState.GAME_OVER) {
    return (
        <div className="flex flex-col items-center justify-center h-full bg-red-950 text-white font-mono p-4 relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
          <h1 className="text-6xl mb-2 font-bold text-red-500 drop-shadow-[0_0_25px_rgba(220,38,38,0.8)] z-10">YOU DIED</h1>
          <div className="text-xl text-red-300 italic mb-8 text-center max-w-md z-10 px-4">"{deathMsg}"</div>
          
          <div className="bg-red-900/30 p-6 rounded-xl border border-red-800 mb-8 z-10 w-64">
              <div className="flex justify-between mb-2"><span>LEVEL REACHED:</span> <span className="font-bold text-yellow-400">{player.level}</span></div>
              <div className="flex justify-between"><span>GOLD HOARDED:</span> <span className="font-bold text-yellow-400">{player.gold}</span></div>
          </div>

          <Skull className="w-24 h-24 mb-8 text-red-600 animate-pulse z-10" />
          
          <button onClick={handleRestart} className="px-8 py-4 bg-red-800 text-white font-bold rounded hover:bg-red-700 border-2 border-red-600 shadow-[0_0_15px_rgba(220,38,38,0.5)] active:scale-95 transition-all z-10">
             TRY AGAIN
          </button>
        </div>
    );
  }

  const activeStats = getPlayerStats();

  return (
    <div className="flex flex-col h-full w-full max-w-4xl mx-auto bg-slate-900 shadow-2xl overflow-hidden relative">
      
      <div className="bg-slate-800/90 backdrop-blur-sm p-3 flex justify-between items-center text-xs sm:text-sm border-b border-slate-700 z-10 shadow-md">
        <div className="flex gap-4 items-center">
            <span className="flex items-center text-red-400 font-bold"><Heart className="w-4 h-4 mr-1 fill-current"/> {player.hp}/{player.maxHp}</span>
            <span className="flex items-center text-amber-400"><Sword className="w-4 h-4 mr-1"/> {activeStats.dmgBonus >= 0 ? '+' : ''}{activeStats.dmgBonus}</span>
            <span className="flex items-center text-slate-400"><Shield className="w-4 h-4 mr-1"/> {activeStats.ac}</span>
            <span className="flex items-center text-yellow-400"><Briefcase className="w-4 h-4 mr-1"/> {player.gold}g</span>
            {player.mount && <span className="flex items-center text-amber-600 font-bold"><Footprints className="w-4 h-4 mr-1"/> {player.mount.name}</span>}
        </div>
        <div className="flex items-center gap-4">
            <div className="text-emerald-400 font-bold">LVL {player.level}</div>
            <button onClick={handleRestart} className="p-1 hover:bg-slate-700 rounded text-slate-400 hover:text-white transition-colors" title="Regenerate World">
                <RefreshCw className="w-4 h-4" />
            </button>
        </div>
      </div>

      <div className="flex-1 relative bg-black flex items-center justify-center p-0 overflow-hidden">
        
        {/* Battle Screen */}
        {gameState === GameState.BATTLE && battleState && (
           <div className="absolute inset-0 z-20 bg-slate-900/95 flex flex-col p-4 animate-in fade-in duration-300">
              <div className="flex-1 flex flex-col items-center justify-center gap-8">
                  <div className="text-9xl animate-pulse drop-shadow-2xl">{battleState.enemy.symbol}</div>
                  <div className="text-center w-full max-w-md">
                      <h2 className="text-3xl text-red-500 font-bold mb-2 tracking-widest uppercase">{battleState.enemy.name}</h2>
                      <div className="w-full h-6 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                          <div className="h-full bg-gradient-to-r from-red-800 to-red-500 transition-all duration-500 ease-out" style={{ width: `${(battleState.enemy.hp / battleState.enemy.maxHp) * 100}%`}}></div>
                      </div>
                      <div className="text-right text-xs text-red-400 mt-1">{battleState.enemy.hp} / {battleState.enemy.maxHp} HP</div>
                  </div>
              </div>
              
              <div className="bg-slate-800/80 p-3 rounded-lg h-32 overflow-y-auto mb-4 font-mono text-sm border border-slate-700 shadow-inner">
                 {battleState.log.map((l, i) => <div key={i} className="mb-1 text-slate-300 border-b border-slate-700/50 pb-1 last:border-0">{l}</div>)}
                 <div ref={logsEndRef} />
              </div>

              <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto w-full">
                  <button onClick={() => battleAction('ATTACK')} className="bg-red-800 hover:bg-red-700 p-4 rounded-xl font-bold text-white flex items-center justify-center gap-2 border border-red-600 shadow-lg active:scale-95 transition-transform"><Sword className="w-6 h-6"/> FIGHT</button>
                  <button onClick={() => battleAction('HEAL')} className="bg-emerald-800 hover:bg-emerald-700 p-4 rounded-xl font-bold text-white flex items-center justify-center gap-2 border border-emerald-600 shadow-lg active:scale-95 transition-transform"><Heart className="w-6 h-6"/> HEAL</button>
                  <button onClick={() => battleAction('RUN')} className="bg-slate-700 hover:bg-slate-600 p-4 rounded-xl font-bold text-white col-span-2 border border-slate-500 shadow-lg active:scale-95 transition-transform">RUN</button>
              </div>
           </div>
        )}

        {/* Dialog */}
        {gameState === GameState.DIALOG && dialogState && (
             <div className="absolute bottom-4 left-4 right-4 z-30 bg-indigo-950/95 border-2 border-indigo-500 p-6 rounded-xl shadow-2xl animate-in slide-in-from-bottom-10 max-w-lg mx-auto backdrop-blur-md">
                 <h3 className="text-yellow-400 font-bold mb-3 flex items-center text-lg"><MessageSquare className="w-5 h-5 mr-2"/> {dialogState.npc.name}</h3>
                 
                 {dialogState.step === 'OPTIONS' && dialogState.npc.options ? (
                     <div className="space-y-2">
                         <p className="text-white text-lg italic mb-4 font-serif">"{dialogState.currentText[0]}"</p>
                         {dialogState.npc.options.map((opt, i) => (
                             <button key={i} onClick={() => selectDialogOption(opt)} className="w-full text-left bg-indigo-900/50 hover:bg-indigo-700 p-3 rounded border border-indigo-700 text-indigo-100 flex justify-between items-center transition-colors">
                                 {opt.label} <ChevronRight className="w-4 h-4"/>
                             </button>
                         ))}
                         <button onClick={() => { setGameState(GameState.ROAMING); setDialogState(null); }} className="w-full text-left bg-slate-800/50 hover:bg-slate-700 p-3 rounded border border-slate-600 text-slate-300 mt-4 text-sm">Bye.</button>
                     </div>
                 ) : (
                     <div>
                        <p className="text-white text-xl leading-relaxed mb-6 font-serif animate-in fade-in">
                            {dialogState.currentText[dialogState.textIndex]}
                        </p>
                        <button onClick={advanceDialog} className="w-full bg-indigo-700 hover:bg-indigo-600 p-3 rounded-lg text-sm font-bold flex items-center justify-center transition-colors">
                            {dialogState.textIndex < dialogState.currentText.length - 1 ? 'MORE' : 'CLOSE'} <ChevronRight className="w-4 h-4 ml-1"/>
                        </button>
                     </div>
                 )}
             </div>
        )}

        {showStats && (
            <div className="absolute inset-0 z-50 bg-slate-950/95 p-6 flex flex-col animate-in zoom-in-95 overflow-y-auto">
                 <div className="max-w-md mx-auto w-full bg-[#eaddcf] text-slate-900 rounded-sm p-8 shadow-2xl font-serif relative">
                    <h2 className="text-3xl font-bold text-center border-b-2 border-slate-900 pb-2 mb-6 uppercase tracking-wider">SHEET</h2>
                    <div className="space-y-4 mb-8">
                        <div className="flex justify-between items-center border-b border-slate-400 pb-1"><span className="font-bold">Max HP</span><span className="font-mono text-xl">{player.maxHp}</span></div>
                        <div className="flex justify-between items-center border-b border-slate-400 pb-1"><span className="font-bold">Strength</span><span className="font-mono text-xl">{player.str}</span></div>
                        <div className="flex justify-between items-center border-b border-slate-400 pb-1"><span className="font-bold">AC</span><span className="font-mono text-xl">{activeStats.ac}</span></div>
                        <div className="flex justify-between items-center border-b border-slate-400 pb-1"><span className="font-bold">Gold</span><span className="font-mono text-xl">{player.gold}</span></div>
                    </div>
                    <button onClick={() => setShowStats(false)} className="mt-8 w-full border-2 border-slate-900 p-3 font-bold hover:bg-slate-900 hover:text-[#eaddcf] transition-colors uppercase tracking-widest">CLOSE</button>
                 </div>
            </div>
        )}

        {showInventory && (
            <div className="absolute inset-0 z-40 bg-slate-900/95 p-6 flex flex-col animate-in fade-in backdrop-blur-md">
                <div className="flex justify-between items-center border-b border-slate-700 pb-2 mb-4">
                     <h2 className="text-2xl font-bold text-slate-100">INVENTORY</h2>
                     <button onClick={() => setShowInventory(false)} className="text-slate-400 hover:text-white font-bold">X</button>
                </div>
                
                <div className="flex-1 overflow-y-auto pr-1">
                    
                    {/* Equipped Section - Explicit Header */}
                    <div className="mb-6">
                        <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2 border-b border-slate-800 pb-1">Equipped Gear</h3>
                        <div className="space-y-2">
                             <div className="bg-slate-800/80 p-3 rounded border border-emerald-900/30 flex justify-between items-center shadow-sm">
                                 <div className="flex items-center gap-3">
                                     <div className="bg-slate-900 p-2 rounded text-emerald-500"><Sword className="w-5 h-5"/></div>
                                     <div>
                                         <div className="font-bold text-emerald-200">{player.equippedWeapon?.name || "Bare Hands"}</div>
                                         <div className="text-xs text-slate-500">Main Hand</div>
                                     </div>
                                 </div>
                                 {player.equippedWeapon && <button onClick={() => unequipItem('WEAPON')} className="text-xs bg-slate-700 hover:bg-slate-600 px-3 py-1 rounded transition-colors">Unequip</button>}
                             </div>

                             <div className="bg-slate-800/80 p-3 rounded border border-emerald-900/30 flex justify-between items-center shadow-sm">
                                 <div className="flex items-center gap-3">
                                     <div className="bg-slate-900 p-2 rounded text-blue-500"><Shirt className="w-5 h-5"/></div>
                                     <div>
                                         <div className="font-bold text-blue-200">{player.equippedArmor?.name || "Tattered Rags"}</div>
                                         <div className="text-xs text-slate-500">Body</div>
                                     </div>
                                 </div>
                                 {player.equippedArmor && <button onClick={() => unequipItem('ARMOR')} className="text-xs bg-slate-700 hover:bg-slate-600 px-3 py-1 rounded transition-colors">Unequip</button>}
                             </div>

                             {player.mount && (
                                 <div className="bg-slate-800/80 p-3 rounded border border-amber-900/30 flex justify-between items-center shadow-sm">
                                     <div className="flex items-center gap-3">
                                         <div className="bg-slate-900 p-2 rounded text-amber-500"><Footprints className="w-5 h-5"/></div>
                                         <div>
                                             <div className="font-bold text-amber-200">{player.mount.name}</div>
                                             <div className="text-xs text-slate-500">Mount</div>
                                         </div>
                                     </div>
                                     <button onClick={() => unequipItem('MOUNT')} className="text-xs bg-slate-700 hover:bg-slate-600 px-3 py-1 rounded transition-colors">Dismount</button>
                                 </div>
                             )}
                        </div>
                    </div>

                    {/* Backpack Section - Explicit Header */}
                    <div>
                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 border-b border-slate-800 pb-1">Backpack</h3>
                        {player.inventory.length === 0 && <div className="text-slate-600 italic text-center p-4">Empty...</div>}
                        <div className="space-y-2">
                            {player.inventory.map((item, idx) => (
                                <div key={idx} className="bg-slate-800 p-3 rounded-lg border border-slate-700 flex justify-between items-center hover:bg-slate-750 transition-colors">
                                    <div>
                                        <div className="font-bold text-amber-100">{item.name}</div>
                                        <div className="text-xs text-slate-400">{item.description}</div>
                                    </div>
                                    {(item.type === ItemType.WEAPON || item.type === ItemType.ARMOR || item.type === ItemType.MOUNT) && (
                                        <button onClick={() => equipItem(item, idx)} className="text-xs font-bold bg-slate-700 text-slate-200 px-3 py-2 rounded hover:bg-slate-600 transition-colors">EQUIP</button>
                                    )}
                                    {item.type === ItemType.POTION && (
                                        <button onClick={() => {
                                            const newInv = [...player.inventory];
                                            newInv.splice(idx, 1);
                                            setPlayer(p => ({ ...p, hp: Math.min(p.hp + item.value, p.maxHp), inventory: newInv }));
                                            addLog(`Drank ${item.name}.`);
                                            sfx.playWin();
                                            setShowInventory(false);
                                        }} className="text-xs font-bold bg-emerald-800 text-emerald-100 px-3 py-2 rounded hover:bg-emerald-700 transition-colors">USE</button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                <button onClick={() => setShowInventory(false)} className="mt-4 w-full bg-slate-700 text-slate-200 p-3 rounded-lg font-bold hover:bg-slate-600 transition-colors shadow-lg">CLOSE BACKPACK</button>
            </div>
        )}

        <MapRenderer mapData={getCurrentMap()} player={player} />
      </div>

      <div className="h-24 bg-slate-950 border-t border-slate-800 p-2 overflow-y-auto font-mono text-xs text-green-400/90 shadow-inner">
         {logs.map((l, i) => <div key={i} className="mb-1 border-l-2 border-green-900 pl-2">{l}</div>)}
         <div ref={logsEndRef} />
      </div>

      <div className="bg-slate-900 pb-8 px-4 pt-2 shadow-[0_-10px_40px_rgba(0,0,0,0.5)] z-20">
        <DPad onMove={handleMove} onInteract={handleInteract} onMenu={() => setShowInventory(true)} onStats={() => setShowStats(true)}/>
      </div>

    </div>
  );
}
