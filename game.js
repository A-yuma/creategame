/* ==========================================================================
   Elemental Forge & Dungeon - V4 Perfect Engine
   Features: Auto-Equip Best, Rock-Solid DnD System, Corrected Hero Slash Animation
   ========================================================================== */

(function () {
  'use strict';

  // --- Sound Effects System (Web Audio API Synthesizer) ---
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.enabled = true;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    play(type) {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      if (type === 'spawn') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(640, now + 0.1);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
      } else if (type === 'merge') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.15);
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
      } else if (type === 'equip') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.linearRampToValueAtTime(850, now + 0.15);
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
      } else if (type === 'hit') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.08);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
      } else if (type === 'crit') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(1200, now + 0.2);
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
      } else if (type === 'sell') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.setValueAtTime(1200, now + 0.05);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
      } else if (type === 'boss') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(100, now);
        osc.frequency.linearRampToValueAtTime(280, now + 0.35);
        gain.gain.setValueAtTime(0.4, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.38);
        osc.start(now);
        osc.stop(now + 0.38);
      }
    }
  }

  const sound = new SoundEngine();

  // --- Complete 50-Item Database Across All 5 Equipment Types ---
  const ITEM_SLOTS = ['weapon', 'armor', 'helmet', 'ring', 'amulet'];

  const RARITY_INFO = {
    common: { name: 'コモン', class: 'rarity-common', statMult: 1.0, color: '#94a3b8' },
    uncommon: { name: 'アンコモン', class: 'rarity-uncommon', statMult: 1.3, color: '#22c55e' },
    rare: { name: 'レア', class: 'rarity-rare', statMult: 1.8, color: '#3b82f6' },
    epic: { name: 'エピック', class: 'rarity-epic', statMult: 2.5, color: '#a855f7' },
    legendary: { name: 'レジェンダリー', class: 'rarity-legendary', statMult: 4.0, color: '#f59e0b' },
    mythic: { name: 'ミシック', class: 'rarity-mythic', statMult: 7.0, color: '#ef4444' }
  };

  const ITEM_ITEMS_DB = {
    weapon: [
      { level: 1, name: '木彫りの短剣', icon: 'fa-fire', baseAtk: 6, baseDef: 0 },
      { level: 2, name: '見習いの長剣', icon: 'fa-dagger', baseAtk: 14, baseDef: 0 },
      { level: 3, name: '鉄の騎士大剣', icon: 'fa-gavel', baseAtk: 32, baseDef: 2 },
      { level: 4, name: '鋼鉄のバトルアックス', icon: 'fa-shield-cat', baseAtk: 70, baseDef: 5 },
      { level: 5, name: '紅蓮の魔炎剣', icon: 'fa-wand-magic-sparkles', baseAtk: 150, baseDef: 10 },
      { level: 6, name: '迅雷の紫電ブレード', icon: 'fa-bolt-lightning', baseAtk: 320, baseDef: 18 },
      { level: 7, name: '竜燐の大狂斧', icon: 'fa-dragon', baseAtk: 680, baseDef: 35 },
      { level: 8, name: '聖剣エクスカリバー', icon: 'fa-hand-sparkles', baseAtk: 1400, baseDef: 80 },
      { level: 9, name: '深淵の魔神鎌', icon: 'fa-skull-crossbones', baseAtk: 2900, baseDef: 150 },
      { level: 10, name: '創世神の極光剣', icon: 'fa-sun', baseAtk: 6000, baseDef: 300 }
    ],
    armor: [
      { level: 1, name: '旅人の皮ベスト', icon: 'fa-shirt', baseAtk: 0, baseDef: 4 },
      { level: 2, name: '見習いチェインメイル', icon: 'fa-shirt', baseAtk: 2, baseDef: 10 },
      { level: 3, name: '鉄騎士の胸甲', icon: 'fa-shield', baseAtk: 5, baseDef: 24 },
      { level: 4, name: '鋼鉄のプレートアーマー', icon: 'fa-shield-halved', baseAtk: 12, baseDef: 55 },
      { level: 5, name: '緋色の魔導鎧', icon: 'fa-user-shield', baseAtk: 30, baseDef: 120 },
      { level: 6, name: '嵐のガーディアンメイル', icon: 'fa-shield-heart', baseAtk: 60, baseDef: 260 },
      { level: 7, name: '竜スケイルメイル', icon: 'fa-dragon', baseAtk: 130, baseDef: 550 },
      { level: 8, name: 'イージスの聖騎士甲冑', icon: 'fa-shield-cat', baseAtk: 300, baseDef: 1100 },
      { level: 9, name: '暗黒竜の冥界装甲', icon: 'fa-user-ninja', baseAtk: 600, baseDef: 2400 },
      { level: 10, name: '不滅神域のアークアーマー', icon: 'fa-crown', baseAtk: 1200, baseDef: 5000 }
    ],
    helmet: [
      { level: 1, name: '布の皮フード', icon: 'fa-hat-wizard', baseAtk: 1, baseDef: 2 },
      { level: 2, name: 'スカウトヘルム', icon: 'fa-helmet-safety', baseAtk: 3, baseDef: 6 },
      { level: 3, name: '鉄兵のフルヘルム', icon: 'fa-helmet-safety', baseAtk: 8, baseDef: 14 },
      { level: 4, name: 'ナイトバイザー', icon: 'fa-mask', baseAtk: 18, baseDef: 32 },
      { level: 5, name: 'ヴァルキリークラウン', icon: 'fa-chess-queen', baseAtk: 40, baseDef: 70 },
      { level: 6, name: '雷神のバイキング角兜', icon: 'fa-ghost', baseAtk: 85, baseDef: 150 },
      { level: 7, name: 'ドラゴンクラウン', icon: 'fa-dragon', baseAtk: 180, baseDef: 320 },
      { level: 8, name: '聖なる天界ヘルム', icon: 'fa-sun', baseAtk: 400, baseDef: 700 },
      { level: 9, name: '魔界覇王の角冠', icon: 'fa-skull', baseAtk: 850, baseDef: 1450 },
      { level: 10, name: '創世神の王冠', icon: 'fa-crown', baseAtk: 1800, baseDef: 3000 }
    ],
    ring: [
      { level: 1, name: '銅の指輪', icon: 'fa-ring', baseAtk: 2, baseDef: 1 },
      { level: 2, name: 'シルバーリング', icon: 'fa-ring', baseAtk: 5, baseDef: 3 },
      { level: 3, name: 'ゴールドバンド', icon: 'fa-ring', baseAtk: 12, baseDef: 8 },
      { level: 4, name: 'ルビーの情熱指輪', icon: 'fa-gem', baseAtk: 28, baseDef: 16 },
      { level: 5, name: 'サファイアの祈り指輪', icon: 'fa-ring', baseAtk: 60, baseDef: 35 },
      { level: 6, name: 'エメラルド風環', icon: 'fa-circle-nodes', baseAtk: 130, baseDef: 80 },
      { level: 7, name: '竜眼の秘宝指輪', icon: 'fa-eye', baseAtk: 280, baseDef: 170 },
      { level: 8, name: '大天使の祈念輪', icon: 'fa-star', baseAtk: 600, baseDef: 360 },
      { level: 9, name: 'ネクロマンサーの邪環', icon: 'fa-skull', baseAtk: 1300, baseDef: 750 },
      { level: 10, name: '全知全能のリング・オブ・オリジン', icon: 'fa-infinity', baseAtk: 2700, baseDef: 1600 }
    ],
    amulet: [
      { level: 1, name: '木彫りの魔石', icon: 'fa-gem', baseAtk: 3, baseDef: 1 },
      { level: 2, name: '原石ペンダント', icon: 'fa-gem', baseAtk: 7, baseDef: 4 },
      { level: 3, name: 'マナクリスタル', icon: 'fa-wand-magic', baseAtk: 16, baseDef: 10 },
      { level: 4, name: '太陽の護符', icon: 'fa-sun', baseAtk: 35, baseDef: 20 },
      { level: 5, name: '月光のアミュレット', icon: 'fa-moon', baseAtk: 75, baseDef: 45 },
      { level: 6, name: 'エレメンタルコア', icon: 'fa-atom', baseAtk: 160, baseDef: 95 },
      { level: 7, name: 'ドラゴンの心臓魔石', icon: 'fa-heart-pulse', baseAtk: 350, baseDef: 210 },
      { level: 8, name: '聖霊の宝玉', icon: 'fa-spa', baseAtk: 750, baseDef: 450 },
      { level: 9, name: 'カオスオーブ', icon: 'fa-compact-disc', baseAtk: 1600, baseDef: 950 },
      { level: 10, name: '世界樹の神聖アミュレット', icon: 'fa-tree', baseAtk: 3400, baseDef: 2000 }
    ]
  };

  // Initial Game State
  const DEFAULT_STATE = {
    gold: 50,
    soul: 0,
    gem: 0,
    maxStage: 1,
    currentStage: 1,
    stageKills: 0,
    heroHp: 200,
    spawnCost: 10,

    board: new Array(25).fill(null),

    equipped: {
      weapon: null,
      armor: null,
      helmet: null,
      ring: null,
      amulet: null
    },

    upgrades: {
      spawnCost: 0,
      spawnLevel: 0,
      atkBoost: 0,
      defBoost: 0,
      goldDrop: 0,
      autoSpawnRate: 0
    },

    soulUpgrades: {
      soulAtk: 0,
      soulGold: 0,
      soulCrit: 0
    },

    codex: {},

    autoSpawn: false,
    soundEnabled: true,
    hasSeenTutorial: false
  };

  let gameState = JSON.parse(JSON.stringify(DEFAULT_STATE));

  // Global Drag State (Rock-solid for all browsers)
  let globalDragContext = null; // { sourceType: 'board'|'equipped', index: number|string, item: object }
  let selectedSlotIndex = null;
  let activeModalItem = null;

  // Battle Variables
  let enemy = { name: 'ゴブリン', hp: 100, maxHp: 100, atk: 5, isBoss: false, type: 'slime' };
  let heroCurrentHp = 200;
  let heroMaxHp = 200;
  let heroAttackProgress = 0;
  let enemyAttackProgress = 0;
  let lastFrameTime = performance.now();
  let damageShakeTime = 0;

  // --- Helper Functions ---
  function formatNum(num) {
    if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
    if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
    if (num >= 1e3) return (num / 1e3).toFixed(1) + 'K';
    return Math.floor(num).toLocaleString();
  }

  function getRandomRarity() {
    const rand = Math.random();
    if (rand < 0.55) return 'common';
    if (rand < 0.80) return 'uncommon';
    if (rand < 0.93) return 'rare';
    if (rand < 0.98) return 'epic';
    if (rand < 0.995) return 'legendary';
    return 'mythic';
  }

  function getItemScore(item) {
    if (!item) return 0;
    const rarityMults = { common: 1, uncommon: 1.3, rare: 1.8, epic: 2.5, legendary: 4.0, mythic: 7.0 };
    const rMult = rarityMults[item.rarity] || 1;
    return item.level * 1000 + (item.atk + item.def) * rMult;
  }

  function createItem(level = 1, fixedType = null, fixedRarity = null) {
    const type = fixedType || ITEM_SLOTS[Math.floor(Math.random() * ITEM_SLOTS.length)];
    const dbList = ITEM_ITEMS_DB[type];
    const dbIndex = Math.min(level - 1, dbList.length - 1);
    const template = dbList[dbIndex];
    const rarityKey = fixedRarity || getRandomRarity();
    const rarity = RARITY_INFO[rarityKey];

    const atk = Math.floor(template.baseAtk * rarity.statMult * (1 + level * 0.25));
    const def = Math.floor(template.baseDef * rarity.statMult * (1 + level * 0.25));

    const critBonus = (rarityKey === 'rare' || rarityKey === 'epic') ? 3 : (rarityKey === 'legendary' ? 8 : (rarityKey === 'mythic' ? 15 : 0));
    const vampBonus = (rarityKey === 'epic' || rarityKey === 'legendary') ? 2 : (rarityKey === 'mythic' ? 5 : 0);

    return {
      id: 'item_' + Date.now() + '_' + Math.floor(Math.random() * 10000),
      level: level,
      name: template.name,
      type: type,
      icon: template.icon,
      rarity: rarityKey,
      atk: atk,
      def: def,
      critRate: critBonus,
      vamp: vampBonus,
      sellValue: Math.floor(12 * Math.pow(2, level - 1) * rarity.statMult)
    };
  }

  function getHeroStats() {
    let baseAtk = 10;
    let baseDef = 2;
    let critRate = 5;
    let critDmg = 150;
    let atkSpeed = 1.0;
    let vamp = 0;

    ITEM_SLOTS.forEach(slot => {
      const item = gameState.equipped[slot];
      if (item) {
        baseAtk += item.atk || 0;
        baseDef += item.def || 0;
        critRate += item.critRate || 0;
        vamp += item.vamp || 0;
      }
    });

    const labAtkMult = 1 + (gameState.upgrades.atkBoost * 0.15);
    const labDefMult = 1 + (gameState.upgrades.defBoost * 0.15);
    const soulAtkMult = 1 + (gameState.soulUpgrades.soulAtk * 0.25);
    const soulCritMult = gameState.soulUpgrades.soulCrit * 2;
    const codexCount = Object.keys(gameState.codex).length;
    const codexMult = 1 + (codexCount * 0.01);

    const finalAtk = Math.floor(baseAtk * labAtkMult * soulAtkMult * codexMult);
    const finalDef = Math.floor(baseDef * labDefMult * codexMult);
    const finalCritRate = Math.min(100, critRate + soulCritMult);

    return {
      atk: finalAtk,
      def: finalDef,
      critRate: finalCritRate,
      critDmg: critDmg,
      atkSpeed: atkSpeed,
      vamp: vamp,
      maxHp: 200 + finalDef * 12
    };
  }

  // --- NEW FEATURE: Auto-Equip Best Items across all 5 slots ---
  function autoEquipBest() {
    let equippedAnyNew = false;

    ITEM_SLOTS.forEach(slotType => {
      // Find all candidates for this slot type (currently equipped + on board)
      const currentEquipped = gameState.equipped[slotType];
      let bestItem = currentEquipped;
      let bestScore = getItemScore(currentEquipped);
      let bestBoardIndex = -1;

      for (let i = 0; i < 25; i++) {
        const item = gameState.board[i];
        if (item && item.type === slotType) {
          const score = getItemScore(item);
          if (score > bestScore) {
            bestScore = score;
            bestItem = item;
            bestBoardIndex = i;
          }
        }
      }

      // If a better item was found on the board, equip it!
      if (bestBoardIndex !== -1) {
        gameState.board[bestBoardIndex] = currentEquipped; // Swap out previous
        gameState.equipped[slotType] = bestItem; // Equip best
        equippedAnyNew = true;
      }
    });

    if (equippedAnyNew) {
      sound.play('equip');
      renderHeroStatsUI();
      renderMergeBoardUI();
    }
  }

  // --- UI Renderers ---

  function updateResourcesUI() {
    document.getElementById('res-gold').textContent = formatNum(gameState.gold);
    document.getElementById('res-soul').textContent = formatNum(gameState.soul);
    document.getElementById('res-gem').textContent = formatNum(gameState.gem);

    const spawnCost = Math.floor(10 * Math.pow(1.12, gameState.upgrades.spawnCost));
    gameState.spawnCost = spawnCost;
    document.getElementById('spawn-cost').textContent = formatNum(spawnCost);
  }

  function renderHeroStatsUI() {
    const stats = getHeroStats();
    heroMaxHp = stats.maxHp;

    document.getElementById('stat-atk').textContent = formatNum(stats.atk);
    document.getElementById('stat-def').textContent = formatNum(stats.def);
    document.getElementById('stat-crit-rate').textContent = stats.critRate + '%';
    document.getElementById('stat-crit-dmg').textContent = stats.critDmg + '%';
    document.getElementById('stat-atk-speed').textContent = stats.atkSpeed.toFixed(1) + '回/秒';
    document.getElementById('stat-vamp').textContent = stats.vamp + '%';

    document.getElementById('hero-level-display').textContent = `Lv.${gameState.currentStage} 冒険者`;
    document.getElementById('hero-hp-text').textContent = `${formatNum(heroCurrentHp)} / ${formatNum(heroMaxHp)}`;
    const pct = Math.max(0, Math.min(100, (heroCurrentHp / heroMaxHp) * 100));
    document.getElementById('hero-hp-bar').style.width = pct + '%';

    // Render 5 Equipment Slots
    ITEM_SLOTS.forEach(slot => {
      const slotEl = document.getElementById(`slot-${slot}`);
      const item = gameState.equipped[slot];

      if (item) {
        slotEl.classList.add('equipped');
        const rarity = RARITY_INFO[item.rarity];
        slotEl.innerHTML = `
          <div class="item-tile ${rarity.class}" draggable="true" data-slot-type="${slot}">
            <i class="fa-solid ${item.icon} item-icon"></i>
            <span class="item-lvl">Lv.${item.level}</span>
          </div>
        `;

        const tileEl = slotEl.querySelector('.item-tile');
        tileEl.addEventListener('dragstart', (e) => {
          globalDragContext = { sourceType: 'equipped', index: slot, item: item };
          e.dataTransfer.setData('text/plain', slot);
        });

        tileEl.addEventListener('dragend', () => {
          globalDragContext = null;
          renderMergeBoardUI();
        });

      } else {
        slotEl.classList.remove('equipped');
        const icons = { weapon: 'fa-hand-fist', armor: 'fa-shirt', helmet: 'fa-helmet-safety', ring: 'fa-ring', amulet: 'fa-gem' };
        const labels = { weapon: '武器', armor: '鎧', helmet: '兜', ring: '指輪', amulet: '魔石' };
        slotEl.innerHTML = `
          <i class="fa-solid ${icons[slot]} placeholder-icon"></i>
          <span class="slot-type">${labels[slot]}</span>
        `;
      }

      // Slot Drag & Drop Listeners
      slotEl.ondragover = (e) => {
        e.preventDefault();
        slotEl.classList.add('drag-over');
      };

      slotEl.ondragleave = () => {
        slotEl.classList.remove('drag-over');
      };

      slotEl.ondrop = (e) => {
        e.preventDefault();
        slotEl.classList.remove('drag-over');

        if (!globalDragContext) return;

        if (globalDragContext.sourceType === 'board') {
          const boardIndex = globalDragContext.index;
          const boardItem = gameState.board[boardIndex];
          if (!boardItem) return;

          // Route to matching item type slot automatically
          const targetSlot = boardItem.type;
          const currentEquipped = gameState.equipped[targetSlot];

          gameState.equipped[targetSlot] = boardItem;
          gameState.board[boardIndex] = currentEquipped;

          sound.play('equip');
          globalDragContext = null;
          renderHeroStatsUI();
          renderMergeBoardUI();
        }
      };

      slotEl.onclick = () => {
        if (gameState.equipped[slot]) {
          openItemModal(gameState.equipped[slot], 'equipped');
        }
      };
    });
  }

  // Render Merge Grid Board
  function renderMergeBoardUI() {
    const boardEl = document.getElementById('merge-board');
    boardEl.innerHTML = '';

    let activeHighlightItem = null;
    if (selectedSlotIndex !== null) {
      activeHighlightItem = gameState.board[selectedSlotIndex];
    } else if (globalDragContext && globalDragContext.sourceType === 'board') {
      activeHighlightItem = globalDragContext.item;
    }

    for (let i = 0; i < 25; i++) {
      const slotDiv = document.createElement('div');
      slotDiv.className = 'board-slot';
      slotDiv.dataset.index = i;

      if (selectedSlotIndex === i) {
        slotDiv.classList.add('selected');
      }

      const item = gameState.board[i];

      // Highlight matching merge pairs
      if (item && activeHighlightItem && (selectedSlotIndex !== i) && (!globalDragContext || globalDragContext.index !== i)) {
        if (item.level === activeHighlightItem.level && item.type === activeHighlightItem.type) {
          slotDiv.classList.add('merge-highlight');
        }
      }

      if (item) {
        const rarity = RARITY_INFO[item.rarity];
        const itemTile = document.createElement('div');
        itemTile.className = `item-tile ${rarity.class}`;
        itemTile.setAttribute('draggable', 'true');
        itemTile.innerHTML = `
          <i class="fa-solid ${item.icon} item-icon"></i>
          <span class="item-lvl">Lv.${item.level}</span>
        `;

        itemTile.addEventListener('dragstart', (e) => {
          globalDragContext = { sourceType: 'board', index: i, item: item };
          e.dataTransfer.setData('text/plain', i);
          renderMergeBoardUI();
        });

        itemTile.addEventListener('dragend', () => {
          globalDragContext = null;
          renderMergeBoardUI();
        });

        slotDiv.appendChild(itemTile);
      }

      slotDiv.addEventListener('dragover', (e) => {
        e.preventDefault();
        slotDiv.classList.add('drag-over');
      });

      slotDiv.addEventListener('dragleave', () => {
        slotDiv.classList.remove('drag-over');
      });

      slotDiv.addEventListener('drop', (e) => {
        e.preventDefault();
        slotDiv.classList.remove('drag-over');
        if (!globalDragContext) return;

        if (globalDragContext.sourceType === 'board') {
          handleMergeOrSwap(globalDragContext.index, i);
        } else if (globalDragContext.sourceType === 'equipped') {
          // Unequip item from slot to empty board slot
          const slotName = globalDragContext.index;
          const equippedItem = gameState.equipped[slotName];
          if (equippedItem) {
            const tempBoardItem = gameState.board[i];
            if (!tempBoardItem) {
              gameState.board[i] = equippedItem;
              gameState.equipped[slotName] = null;
            } else if (tempBoardItem.type === slotName) {
              gameState.board[i] = equippedItem;
              gameState.equipped[slotName] = tempBoardItem;
            }
            sound.play('equip');
            renderHeroStatsUI();
            renderMergeBoardUI();
          }
        }
        globalDragContext = null;
      });

      slotDiv.addEventListener('click', () => handleSlotClick(i));

      boardEl.appendChild(slotDiv);
    }
  }

  function handleMergeOrSwap(fromIndex, toIndex) {
    if (fromIndex === toIndex) return;

    const srcItem = gameState.board[fromIndex];
    const targetItem = gameState.board[toIndex];

    if (!srcItem) return;

    if (targetItem && srcItem.level === targetItem.level) {
      const nextLevel = srcItem.level + 1;
      const targetType = (srcItem.type === targetItem.type) ? srcItem.type : srcItem.type;
      const newRarity = (srcItem.rarity === 'mythic' || targetItem.rarity === 'mythic') ? 'mythic' : getRandomRarity();
      
      const mergedItem = createItem(nextLevel, targetType, newRarity);

      gameState.board[toIndex] = mergedItem;
      gameState.board[fromIndex] = null;
      selectedSlotIndex = null;

      const codexKey = `${targetType}_${nextLevel}`;
      gameState.codex[codexKey] = true;
      sound.play('merge');
    } else {
      gameState.board[toIndex] = srcItem;
      gameState.board[fromIndex] = targetItem;
      selectedSlotIndex = null;
    }

    renderMergeBoardUI();
  }

  function handleSlotClick(index) {
    sound.init();

    if (selectedSlotIndex === null) {
      if (gameState.board[index]) {
        selectedSlotIndex = index;
      }
    } else if (selectedSlotIndex === index) {
      openItemModal(gameState.board[index], 'board', index);
      selectedSlotIndex = null;
    } else {
      handleMergeOrSwap(selectedSlotIndex, index);
    }

    renderMergeBoardUI();
  }

  // --- Auto Spawn & Actions ---
  function spawnItem() {
    if (gameState.gold < gameState.spawnCost) return false;

    const emptyIndex = gameState.board.findIndex(slot => slot === null);
    if (emptyIndex === -1) return false;

    gameState.gold -= gameState.spawnCost;
    
    const spawnLvl = 1 + gameState.upgrades.spawnLevel;
    const newItem = createItem(spawnLvl);
    
    gameState.board[emptyIndex] = newItem;

    const codexKey = `${newItem.type}_${newItem.level}`;
    gameState.codex[codexKey] = true;

    sound.play('spawn');
    updateResourcesUI();
    renderMergeBoardUI();
    return true;
  }

  function autoMergeAll() {
    let mergedAny = false;
    for (let i = 0; i < 25; i++) {
      if (!gameState.board[i]) continue;
      for (let j = i + 1; j < 25; j++) {
        if (!gameState.board[j]) continue;
        
        const itemA = gameState.board[i];
        const itemB = gameState.board[j];

        if (itemA.level === itemB.level && itemA.type === itemB.type) {
          const nextLvl = itemA.level + 1;
          const merged = createItem(nextLvl, itemA.type);
          gameState.board[i] = merged;
          gameState.board[j] = null;

          const codexKey = `${itemA.type}_${nextLvl}`;
          gameState.codex[codexKey] = true;
          mergedAny = true;
          break;
        }
      }
    }

    if (mergedAny) {
      sound.play('merge');
      renderMergeBoardUI();
    }
  }

  function clearLowLevelItems() {
    let soldCount = 0;
    for (let i = 0; i < 25; i++) {
      const item = gameState.board[i];
      if (item && item.level <= 2 && item.rarity === 'common') {
        gameState.gold += item.sellValue;
        gameState.board[i] = null;
        soldCount++;
      }
    }

    if (soldCount > 0) {
      sound.play('sell');
      updateResourcesUI();
      renderMergeBoardUI();
    }
  }

  // --- Modal & Compare UI ---
  function openItemModal(item, source, index = null) {
    if (!item) return;
    activeModalItem = { item, source, index };

    const modal = document.getElementById('item-modal');
    const rarity = RARITY_INFO[item.rarity];

    document.getElementById('modal-item-icon').innerHTML = `<i class="fa-solid ${item.icon}" style="color: ${rarity.color}"></i>`;
    document.getElementById('modal-item-name').textContent = `${item.name} (Lv.${item.level})`;
    
    const rarityBadge = document.getElementById('modal-item-rarity');
    rarityBadge.textContent = rarity.name;
    rarityBadge.className = `item-rarity-badge ${rarity.class}`;

    const statsList = document.getElementById('modal-item-stats');
    statsList.innerHTML = `
      <div><i class="fa-solid fa-tag text-muted"></i> 部位: <strong>${item.type.toUpperCase()}</strong></div>
      <div><i class="fa-solid fa-bolt text-warning"></i> 攻撃力: +${formatNum(item.atk)}</div>
      <div><i class="fa-solid fa-shield text-info"></i> 防御力: +${formatNum(item.def)}</div>
      ${item.critRate ? `<div><i class="fa-solid fa-crosshair text-danger"></i> 会心率: +${item.critRate}%</div>` : ''}
      ${item.vamp ? `<div><i class="fa-solid fa-wand-magic-sparkles text-purple"></i> 吸血率: +${item.vamp}%</div>` : ''}
      <div style="margin-top: 6px; color: var(--accent-gold);"><i class="fa-solid fa-coins"></i> 売却価格: ${formatNum(item.sellValue)} G</div>
    `;

    const compareBox = document.getElementById('modal-item-compare');
    const compareDiffList = document.getElementById('compare-diff-list');
    const currentlyEquipped = gameState.equipped[item.type];

    if (source === 'board' && currentlyEquipped) {
      compareBox.classList.remove('hidden');
      const atkDiff = item.atk - currentlyEquipped.atk;
      const defDiff = item.def - currentlyEquipped.def;

      compareDiffList.innerHTML = `
        <div>攻撃力: <span class="${atkDiff >= 0 ? 'stat-diff-pos' : 'stat-diff-neg'}">${atkDiff >= 0 ? '+' : ''}${formatNum(atkDiff)}</span></div>
        <div>防御力: <span class="${defDiff >= 0 ? 'stat-diff-pos' : 'stat-diff-neg'}">${defDiff >= 0 ? '+' : ''}${formatNum(defDiff)}</span></div>
      `;
    } else {
      compareBox.classList.add('hidden');
    }

    const equipBtn = document.getElementById('btn-equip');
    if (source === 'equipped') {
      equipBtn.innerHTML = `<i class="fa-solid fa-arrow-down"></i> 装備解除`;
    } else {
      equipBtn.innerHTML = `<i class="fa-solid fa-shield"></i> 装備する`;
    }

    modal.classList.remove('hidden');
  }

  function closeModals() {
    document.getElementById('item-modal').classList.add('hidden');
    document.getElementById('settings-modal').classList.add('hidden');
    document.getElementById('help-modal').classList.add('hidden');
    activeModalItem = null;
  }

  // --- Lab Upgrades & Codex Rendering ---
  const LAB_UPGRADES_DB = [
    { key: 'spawnCost', name: '召喚コスト軽減', desc: 'エレメント召喚に必要なゴールドコストを軽減します', baseCost: 50, costMult: 1.8 },
    { key: 'spawnLevel', name: '初期生成レベルUP', desc: '召喚されるエレメントの初期レベルを増加します', baseCost: 500, costMult: 3.5 },
    { key: 'atkBoost', name: '攻撃力ブースト', desc: 'ヒーローの全攻撃力を +15% 強化します', baseCost: 100, costMult: 1.5 },
    { key: 'defBoost', name: '防御力ブースト', desc: 'ヒーローの全防御力を +15% 強化します', baseCost: 100, costMult: 1.5 },
    { key: 'goldDrop', name: 'ゴールドドロップ倍率', desc: 'モンスターからの獲得ゴールドを +20% 増加します', baseCost: 200, costMult: 1.6 }
  ];

  function renderLabUI() {
    const listEl = document.getElementById('lab-upgrade-list');
    listEl.innerHTML = '';

    LAB_UPGRADES_DB.forEach(upg => {
      const curLvl = gameState.upgrades[upg.key] || 0;
      const cost = Math.floor(upg.baseCost * Math.pow(upg.costMult, curLvl));

      const card = document.createElement('div');
      card.className = 'upgrade-card';
      card.innerHTML = `
        <div class="upgrade-info">
          <h4>${upg.name} (Lv.${curLvl})</h4>
          <p>${upg.desc}</p>
        </div>
        <button class="primary-btn btn-buy-lab" data-key="${upg.key}">
          <i class="fa-solid fa-coins"></i> ${formatNum(cost)}
        </button>
      `;

      card.querySelector('.btn-buy-lab').addEventListener('click', () => {
        if (gameState.gold >= cost) {
          gameState.gold -= cost;
          gameState.upgrades[upg.key] = curLvl + 1;
          sound.play('spawn');
          updateResourcesUI();
          renderLabUI();
          renderHeroStatsUI();
        }
      });

      listEl.appendChild(card);
    });
  }

  function renderCodexUI() {
    const gridEl = document.getElementById('codex-grid');
    gridEl.innerHTML = '';

    let unlockedCount = 0;
    let totalItems = 0;

    ITEM_SLOTS.forEach(type => {
      ITEM_ITEMS_DB[type].forEach(item => {
        totalItems++;
        const codexKey = `${type}_${item.level}`;
        const isUnlocked = !!gameState.codex[codexKey];
        if (isUnlocked) unlockedCount++;

        const card = document.createElement('div');
        card.className = `codex-card ${isUnlocked ? 'unlocked' : ''}`;
        card.innerHTML = `
          <i class="fa-solid ${item.icon}"></i>
          <span class="name">${isUnlocked ? item.name : '???'}</span>
          <span class="name" style="font-size: 9px; opacity: 0.7;">Lvl.${item.level} [${type.substring(0,3)}]</span>
        `;
        gridEl.appendChild(card);
      });
    });

    document.getElementById('codex-completion').textContent = `${unlockedCount} / ${totalItems}`;
  }

  const SOUL_UPGRADES_DB = [
    { key: 'soulAtk', name: '古の力 (攻撃力+25%)', desc: 'ソウルオーブによる永続攻撃力強化', cost: 1 },
    { key: 'soulGold', name: '黄金の祝福 (ゴールド+50%)', desc: 'ソウルオーブによるゴールド獲得量強化', cost: 2 },
    { key: 'soulCrit', name: '会心の極意 (会心率+2%)', desc: 'クリティカル確率の永久加算', cost: 3 }
  ];

  function renderSoulUI() {
    const pendingSouls = Math.max(0, Math.floor(Math.pow(gameState.currentStage / 3, 1.5)));
    document.getElementById('pending-souls').innerHTML = `+${formatNum(pendingSouls)} <i class="fa-solid fa-ghost"></i>`;
    document.getElementById('max-stage-reached').textContent = gameState.maxStage;

    const listEl = document.getElementById('soul-upgrade-list');
    listEl.innerHTML = '';

    SOUL_UPGRADES_DB.forEach(upg => {
      const curLvl = gameState.soulUpgrades[upg.key] || 0;
      const cost = upg.cost * (curLvl + 1);

      const card = document.createElement('div');
      card.className = 'upgrade-card';
      card.innerHTML = `
        <div class="upgrade-info">
          <h4>${upg.name} (Lv.${curLvl})</h4>
          <p>${upg.desc}</p>
        </div>
        <button class="secondary-btn btn-buy-soul" data-key="${upg.key}">
          <i class="fa-solid fa-ghost"></i> ${cost}
        </button>
      `;

      card.querySelector('.btn-buy-soul').addEventListener('click', () => {
        if (gameState.soul >= cost) {
          gameState.soul -= cost;
          gameState.soulUpgrades[upg.key] = curLvl + 1;
          sound.play('spawn');
          updateResourcesUI();
          renderSoulUI();
          renderHeroStatsUI();
        }
      });

      listEl.appendChild(card);
    });
  }

  // --- Master Battle Engine & Fully Corrected Hero Slash Direction (V4) ---
  const canvas = document.getElementById('battleCanvas');
  const ctx = canvas.getContext('2d');

  function initMonster() {
    const stage = gameState.currentStage;
    const isBoss = (stage % 10 === 0);

    const baseHp = 50 * Math.pow(1.35, stage - 1);
    const baseAtk = 4 * Math.pow(1.28, stage - 1);

    let monsterType = 'slime';
    let monsterName = 'スライム';

    if (isBoss) {
      monsterType = 'baphomet';
      monsterName = `魔王バフォメット [${stage}F BOSS]`;
    } else if (stage >= 20) {
      monsterType = 'dragon';
      monsterName = `ファイヤードラゴン [${stage}F]`;
    } else if (stage >= 10) {
      monsterType = 'skeleton';
      monsterName = `スケルトン騎士 [${stage}F]`;
    } else if (stage >= 5) {
      monsterType = 'goblin';
      monsterName = `ゴブリン戦士 [${stage}F]`;
    } else {
      monsterType = 'slime';
      monsterName = `グリーン・スライム [${stage}F]`;
    }

    enemy = {
      type: monsterType,
      name: monsterName,
      hp: Math.floor(baseHp * (isBoss ? 4.8 : 1.0)),
      maxHp: Math.floor(baseHp * (isBoss ? 4.8 : 1.0)),
      atk: Math.floor(baseAtk * (isBoss ? 2.0 : 1.0)),
      isBoss: isBoss
    };

    document.getElementById('stage-name').textContent = `ダンジョン - ${stage}F`;
    document.getElementById('stage-progress').textContent = isBoss ? '⚔️ BOSS BATTLE!' : `討伐: ${gameState.stageKills} / 10`;
    document.getElementById('stage-progress-bar').style.width = isBoss ? '100%' : `${(gameState.stageKills / 10) * 100}%`;
    document.getElementById('enemy-name').innerHTML = `<i class="fa-solid ${isBoss ? 'fa-skull text-danger' : 'fa-dragon text-warning'}"></i> ${enemy.name}`;
    updateEnemyHpUI();
  }

  function updateEnemyHpUI() {
    document.getElementById('enemy-hp-text').textContent = `${formatNum(enemy.hp)} / ${formatNum(enemy.maxHp)}`;
    const pct = Math.max(0, Math.min(100, (enemy.hp / enemy.maxHp) * 100));
    document.getElementById('enemy-hp-bar').style.width = pct + '%';
  }

  function spawnDamageText(text, x, y, isCrit, isHero) {
    const overlay = document.getElementById('damage-overlay');
    const el = document.createElement('div');
    el.className = `dmg-number ${isCrit ? 'dmg-crit' : (isHero ? 'dmg-hero' : 'dmg-enemy')}`;
    el.textContent = text;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    overlay.appendChild(el);

    setTimeout(() => {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 800);
  }

  function drawDungeonBackground(stage) {
    const w = canvas.width;
    const h = canvas.height;

    let grad = ctx.createLinearGradient(0, 0, 0, h);
    if (stage >= 30) {
      grad.addColorStop(0, '#11091c');
      grad.addColorStop(1, '#05020a');
    } else if (stage >= 20) {
      grad.addColorStop(0, '#1c0909');
      grad.addColorStop(1, '#080202');
    } else if (stage >= 10) {
      grad.addColorStop(0, '#09151c');
      grad.addColorStop(1, '#03080b');
    } else {
      grad.addColorStop(0, '#071612');
      grad.addColorStop(1, '#020907');
    }

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.75);
    ctx.lineTo(w, h * 0.75);
    ctx.stroke();

    for (let x = 0; x < w; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, h * 0.75);
      ctx.lineTo(x - 20, h);
      ctx.stroke();
    }
  }

  // Draw Hero with Sword Pointing RIGHT (towards enemy at X=360)
  function drawHeroCharacter(x, y, animTime, attackProgress) {
    const bobY = Math.sin(animTime * 6) * 3;

    ctx.save();
    ctx.translate(x, y + bobY);

    // Golden Aura
    if (gameState.currentStage >= 10) {
      ctx.fillStyle = 'rgba(245, 158, 11, 0.18)';
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.fill();
    }

    // Body Armor
    ctx.fillStyle = '#6366f1';
    ctx.fillRect(-14, -18, 28, 36);

    // Chest Plate
    ctx.fillStyle = '#818cf8';
    ctx.fillRect(-10, -14, 20, 16);

    // Knight Helmet
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.arc(0, -26, 16, 0, Math.PI * 2);
    ctx.fill();

    // Helmet Visor & Eye Glowing Rightward (towards enemy)
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-4, -28, 18, 6);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(2, -27, 10, 4);

    // Shield on Left Arm (Back side x = -16)
    ctx.fillStyle = '#3b82f6';
    ctx.beginPath();
    ctx.arc(-16, 2, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#93c5fd';
    ctx.lineWidth = 2;
    ctx.stroke();

    // SWORD & SLASH ANIMATION (Right Hand x = 12, Pointing RIGHT towards Enemy)
    const handX = 12;
    const handY = -4;

    ctx.save();
    ctx.translate(handX, handY);

    // Calculate Sword Swing Angle towards Right (Enemy Direction)
    let swordAngle = -Math.PI / 6; // Ready stance: pointing up-right towards enemy
    if (attackProgress > 0.7) {
      // Swing Forward Slash Arc (from -60 deg to +45 deg towards enemy)
      const slashPhase = (attackProgress - 0.7) / 0.3; // 0 to 1
      swordAngle = (-Math.PI / 2.5) + (slashPhase * Math.PI * 0.8);
    }

    ctx.rotate(swordAngle);

    // Draw Sword Blade Extend RIGHT / UP-RIGHT
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, -32, 6, 32); // Blade
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(-6, -4, 18, 5);  // Hilt Guard
    ctx.fillStyle = '#b45309';
    ctx.fillRect(1, 1, 4, 8);     // Handle Grip
    ctx.restore();

    // SLASH ARC FX (Fires RIGHT towards Enemy X=360)
    if (attackProgress > 0.75) {
      ctx.save();
      ctx.translate(20, -10);
      ctx.strokeStyle = 'rgba(236, 72, 153, 0.85)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      // Arc pointing right towards enemy (+X)
      ctx.arc(0, 0, 45, -Math.PI / 3, Math.PI / 4, false);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 43, -Math.PI / 3, Math.PI / 4, false);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  function drawMonsterCharacter(x, y, type, isBoss, animTime, isAttacking) {
    const bobY = Math.sin(animTime * 5) * 4;
    const shakeX = (damageShakeTime > 0) ? (Math.random() * 10 - 5) : 0;

    ctx.save();
    ctx.translate(x + shakeX, y + bobY);

    if (isBoss) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
      ctx.beginPath();
      ctx.arc(0, 0, 52, 0, Math.PI * 2);
      ctx.fill();
    }

    if (type === 'slime') {
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.ellipse(0, 4, 28, 22, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-10, -4, 5, 0, Math.PI * 2);
      ctx.arc(6, -4, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(-9, -4, 2, 0, Math.PI * 2);
      ctx.arc(7, -4, 2, 0, Math.PI * 2);
      ctx.fill();

    } else if (type === 'goblin') {
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.arc(0, -12, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-16, -16); ctx.lineTo(-30, -26); ctx.lineTo(-14, -6); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(16, -16); ctx.lineTo(30, -26); ctx.lineTo(14, -6); ctx.fill();

      ctx.fillStyle = '#3f6212';
      ctx.fillRect(-12, 4, 24, 24);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-8, -14, 5, 5);
      ctx.fillRect(4, -14, 5, 5);

    } else if (type === 'skeleton') {
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(0, -18, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-8, -20, 6, 6);
      ctx.fillRect(2, -20, 6, 6);

      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -2); ctx.lineTo(0, 24);
      ctx.moveTo(-12, 4); ctx.lineTo(12, 4);
      ctx.moveTo(-10, 12); ctx.lineTo(10, 12);
      ctx.stroke();

    } else if (type === 'dragon' || type === 'baphomet') {
      const size = isBoss ? 38 : 28;
      ctx.fillStyle = isBoss ? '#991b1b' : '#b91c1c';
      ctx.beginPath();
      ctx.arc(0, -10, size, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(-15, -25); ctx.lineTo(-35, -55); ctx.lineTo(-5, -25); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(15, -25); ctx.lineTo(35, -55); ctx.lineTo(5, -25); ctx.fill();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(-12, -14, 6, 0, Math.PI * 2);
      ctx.arc(12, -14, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(-12, -14, 3, 0, Math.PI * 2);
      ctx.arc(12, -14, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function gameLoop(now) {
    const dt = (now - lastFrameTime) / 1000;
    lastFrameTime = now;

    if (damageShakeTime > 0) damageShakeTime -= dt;

    drawDungeonBackground(gameState.currentStage);

    const animTime = now / 1000;
    const heroX = 100;
    const heroY = 135;
    const enemyX = 360;
    const enemyY = 135;

    const stats = getHeroStats();

    heroAttackProgress += dt * stats.atkSpeed;
    enemyAttackProgress += dt * 0.8;

    const isEnemyAttacking = enemyAttackProgress > 0.85;

    drawHeroCharacter(heroX, heroY, animTime, heroAttackProgress);
    drawMonsterCharacter(enemyX, enemyY, enemy.type, enemy.isBoss, animTime, isEnemyAttacking);

    if (heroAttackProgress >= 1.0) {
      heroAttackProgress = 0;

      const isCrit = Math.random() * 100 < stats.critRate;
      let rawDmg = stats.atk * (isCrit ? (stats.critDmg / 100) : 1.0);
      let finalDmg = Math.max(1, Math.floor(rawDmg));

      enemy.hp -= finalDmg;
      damageShakeTime = 0.2;
      sound.play(isCrit ? 'crit' : 'hit');
      spawnDamageText(formatNum(finalDmg), enemyX - 20 + (Math.random() * 20), enemyY - 40, isCrit, false);

      if (stats.vamp > 0) {
        const heal = Math.floor(finalDmg * (stats.vamp / 100));
        heroCurrentHp = Math.min(heroMaxHp, heroCurrentHp + heal);
      }

      if (enemy.hp <= 0) {
        const goldGain = Math.floor(18 * Math.pow(1.25, gameState.currentStage - 1) * (1 + gameState.upgrades.goldDrop * 0.2) * (1 + gameState.soulUpgrades.soulGold * 0.5));
        gameState.gold += goldGain;
        updateResourcesUI();

        if (enemy.isBoss) {
          gameState.currentStage++;
          gameState.maxStage = Math.max(gameState.maxStage, gameState.currentStage);
          gameState.stageKills = 0;
          sound.play('boss');
        } else {
          gameState.stageKills++;
          if (gameState.stageKills >= 10) {
            gameState.currentStage++;
            gameState.maxStage = Math.max(gameState.maxStage, gameState.currentStage);
            gameState.stageKills = 0;
          }
        }

        initMonster();
      }

      updateEnemyHpUI();
      renderHeroStatsUI();
    }

    if (enemyAttackProgress >= 1.0) {
      enemyAttackProgress = 0;

      const rawDmg = Math.max(1, enemy.atk - stats.def);
      heroCurrentHp -= rawDmg;
      spawnDamageText(`-${formatNum(rawDmg)}`, heroX - 10, heroY - 30, false, true);

      if (heroCurrentHp <= 0) {
        heroCurrentHp = heroMaxHp;
        if (gameState.currentStage > 1) {
          gameState.currentStage = Math.max(1, gameState.currentStage - 1);
          gameState.stageKills = 0;
        }
        initMonster();
      }

      renderHeroStatsUI();
    }

    if (gameState.autoSpawn) {
      spawnItem();
    }

    requestAnimationFrame(gameLoop);
  }

  // --- Trash Zone Drag & Drop Handler ---
  function bindTrashZone() {
    const trash = document.getElementById('trash-zone');
    
    trash.addEventListener('dragover', (e) => {
      e.preventDefault();
      trash.classList.add('drag-over');
    });

    trash.addEventListener('dragleave', () => {
      trash.classList.remove('drag-over');
    });

    trash.addEventListener('drop', (e) => {
      e.preventDefault();
      trash.classList.remove('drag-over');
      if (!globalDragContext) return;

      if (globalDragContext.sourceType === 'board') {
        const item = gameState.board[globalDragContext.index];
        if (item) {
          gameState.gold += item.sellValue;
          gameState.board[globalDragContext.index] = null;
          sound.play('sell');
          updateResourcesUI();
          renderMergeBoardUI();
        }
      } else if (globalDragContext.sourceType === 'equipped') {
        const item = gameState.equipped[globalDragContext.index];
        if (item) {
          gameState.gold += item.sellValue;
          gameState.equipped[globalDragContext.index] = null;
          sound.play('sell');
          updateResourcesUI();
          renderHeroStatsUI();
        }
      }
      globalDragContext = null;
    });

    trash.addEventListener('click', () => {
      if (selectedSlotIndex !== null && gameState.board[selectedSlotIndex]) {
        const item = gameState.board[selectedSlotIndex];
        gameState.gold += item.sellValue;
        gameState.board[selectedSlotIndex] = null;
        selectedSlotIndex = null;
        sound.play('sell');
        updateResourcesUI();
        renderMergeBoardUI();
      }
    });
  }

  // --- Save / Load & Event Listeners ---
  function saveGame() {
    try {
      localStorage.setItem('EFD_SAVE_DATA', JSON.stringify(gameState));
    } catch (e) {
      console.error('Save failed', e);
    }
  }

  function loadGame() {
    try {
      const saved = localStorage.getItem('EFD_SAVE_DATA');
      if (saved) {
        const parsed = JSON.parse(saved);
        gameState = Object.assign({}, DEFAULT_STATE, parsed);
      }
    } catch (e) {
      console.error('Load failed', e);
    }
  }

  function bindEvents() {
    // Tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

        const targetTab = btn.dataset.tab;
        btn.classList.add('active');
        document.getElementById(targetTab).classList.add('active');

        if (targetTab === 'tab-lab') renderLabUI();
        if (targetTab === 'tab-codex') renderCodexUI();
        if (targetTab === 'tab-rebirth') renderSoulUI();
      });
    });

    // Action Buttons
    document.getElementById('btn-auto-equip').addEventListener('click', autoEquipBest);
    document.getElementById('btn-spawn').addEventListener('click', spawnItem);
    document.getElementById('btn-auto-merge').addEventListener('click', autoMergeAll);
    document.getElementById('btn-clear-low').addEventListener('click', clearLowLevelItems);
    document.getElementById('toggle-auto-spawn').addEventListener('change', (e) => {
      gameState.autoSpawn = e.target.checked;
    });

    // Modals
    document.getElementById('modal-close').addEventListener('click', closeModals);
    document.getElementById('settings-close').addEventListener('click', closeModals);
    document.getElementById('help-close').addEventListener('click', closeModals);
    document.getElementById('help-ok-btn').addEventListener('click', closeModals);

    document.getElementById('btn-help').addEventListener('click', () => {
      document.getElementById('help-modal').classList.remove('hidden');
    });

    document.getElementById('btn-settings').addEventListener('click', () => {
      document.getElementById('settings-modal').classList.remove('hidden');
    });

    // Equip / Sell Action from Modal
    document.getElementById('btn-equip').addEventListener('click', () => {
      if (!activeModalItem) return;
      const { item, source, index } = activeModalItem;

      if (source === 'board') {
        const targetSlot = item.type;
        const previousEquipped = gameState.equipped[targetSlot];

        gameState.equipped[targetSlot] = item;
        gameState.board[index] = previousEquipped;
        sound.play('equip');
      } else if (source === 'equipped') {
        const emptyIndex = gameState.board.findIndex(slot => slot === null);
        if (emptyIndex !== -1) {
          gameState.board[emptyIndex] = item;
          gameState.equipped[item.type] = null;
        }
      }

      closeModals();
      renderHeroStatsUI();
      renderMergeBoardUI();
    });

    document.getElementById('btn-sell').addEventListener('click', () => {
      if (!activeModalItem) return;
      const { item, source, index } = activeModalItem;

      gameState.gold += item.sellValue;
      if (source === 'board') {
        gameState.board[index] = null;
      } else if (source === 'equipped') {
        gameState.equipped[item.type] = null;
      }

      sound.play('sell');
      closeModals();
      updateResourcesUI();
      renderHeroStatsUI();
      renderMergeBoardUI();
    });

    // Boss Challenge
    document.getElementById('btn-boss-challenge').addEventListener('click', () => {
      const nextBossStage = Math.ceil(gameState.currentStage / 10) * 10;
      gameState.currentStage = nextBossStage > 0 ? nextBossStage : 10;
      gameState.stageKills = 0;
      initMonster();
    });

    // Rebirth Action
    document.getElementById('btn-rebirth').addEventListener('click', () => {
      const pendingSouls = Math.max(0, Math.floor(Math.pow(gameState.currentStage / 3, 1.5)));
      if (pendingSouls <= 0) {
        alert('転生に必要なステージ階層に達していません！(3階以上で可能)');
        return;
      }

      if (confirm(`本当に転生しますか？\n+${pendingSouls} 個のソウルオーブを獲得し、ダンジョン階層と装備がリセットされます。`)) {
        gameState.soul += pendingSouls;
        gameState.gold = 50;
        gameState.currentStage = 1;
        gameState.stageKills = 0;
        gameState.board = new Array(25).fill(null);
        gameState.equipped = { weapon: null, armor: null, helmet: null, ring: null, amulet: null };

        saveGame();
        location.reload();
      }
    });

    // Manual Save & Reset
    document.getElementById('btn-save').addEventListener('click', () => {
      saveGame();
      alert('ゲームデータを保存しました！');
    });

    document.getElementById('btn-manual-save').addEventListener('click', () => {
      saveGame();
      alert('ゲームデータを保存しました！');
    });

    document.getElementById('btn-reset-game').addEventListener('click', () => {
      if (confirm('本当にゲームデータを完全に初期化しますか？')) {
        localStorage.removeItem('EFD_SAVE_DATA');
        location.reload();
      }
    });

    bindTrashZone();

    // Auto-save
    setInterval(saveGame, 10000);
  }

  // --- Game Startup ---
  function initGame() {
    loadGame();
    bindEvents();

    updateResourcesUI();
    renderHeroStatsUI();
    renderMergeBoardUI();
    initMonster();

    if (!gameState.hasSeenTutorial) {
      gameState.hasSeenTutorial = true;
      document.getElementById('help-modal').classList.remove('hidden');
      saveGame();
    }

    requestAnimationFrame(gameLoop);
  }

  window.addEventListener('DOMContentLoaded', initGame);

})();
