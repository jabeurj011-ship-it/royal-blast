const TARGET_LABELS = { grass: 'عشب' };

const GEM_PALETTES = [
  { top: '#ff758f', mid: '#ef233c', bot: '#800f2f', hi: '#ffe5ec' }, // أحمر ياقوتي
  { top: '#5cf2c7', mid: '#00b894', bot: '#005f4b', hi: '#d8fff4' }, // زمردي
  { top: '#7cc6fe', mid: '#1d74f5', bot: '#0a2e85', hi: '#e0f2fe' }, // أزرق ملكي
  { top: '#fff078', mid: '#f59e0b', bot: '#92400e', hi: '#fefce8' }  // ذهبي كهرماني
];

function renderGemSVG(colorIdx) {
  const p = GEM_PALETTES[colorIdx % GEM_PALETTES.length];
  return `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="g${colorIdx}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${p.top}"/>
          <stop offset="55%" stop-color="${p.mid}"/>
          <stop offset="100%" stop-color="${p.bot}"/>
        </linearGradient>
      </defs>
      <rect x="6" y="6" width="52" height="52" rx="14" fill="url(#g${colorIdx})"/>
      <polygon points="18,12 46,12 54,22 32,32 10,22" fill="${p.hi}" opacity="0.34"/>
      <ellipse cx="22" cy="17" rx="8" ry="3.5" transform="rotate(-18 22 17)" fill="#ffffff" opacity="0.72"/>
      <rect x="8" y="8" width="48" height="48" rx="12" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="2"/>
    </svg>
  `;
}

const BOOSTER_SVG = {
  barrel: `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="tntB" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#7c2d12"/>
          <stop offset="35%" stop-color="#fb923c"/>
          <stop offset="70%" stop-color="#ea580c"/>
          <stop offset="100%" stop-color="#431407"/>
        </linearGradient>
      </defs>
      <path d="M32 14 C38 4, 48 5, 50 12" fill="none" stroke="#eab308" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="50" cy="11" r="6" fill="#fef08a"/>
      <rect x="13" y="14" width="38" height="40" rx="11" fill="url(#tntB)" stroke="#fef08a" stroke-width="2"/>
      <rect x="12" y="21" width="40" height="5" rx="2" fill="#e5e7eb"/>
      <rect x="12" y="42" width="40" height="5" rx="2" fill="#e5e7eb"/>
      <text x="32" y="38.5" text-anchor="middle" font-size="13" font-weight="900" fill="#fef08a">TNT</text>
    </svg>
  `,
  rocket_h: `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="rhB" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#e0f2fe"/>
          <stop offset="50%" stop-color="#38bdf8"/>
          <stop offset="100%" stop-color="#1d4ed8"/>
        </linearGradient>
      </defs>
      <polygon points="7,32 22,18 22,46" fill="#facc15" stroke="#fff" stroke-width="1.5"/>
      <polygon points="57,32 42,18 42,46" fill="#facc15" stroke="#fff" stroke-width="1.5"/>
      <rect x="20" y="22" width="24" height="20" rx="10" fill="url(#rhB)" stroke="#fff" stroke-width="2"/>
      <circle cx="32" cy="32" r="4.5" fill="#fef08a"/>
    </svg>
  `,
  rocket_v: `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="rvB" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#e0f2fe"/>
          <stop offset="50%" stop-color="#38bdf8"/>
          <stop offset="100%" stop-color="#1d4ed8"/>
        </linearGradient>
      </defs>
      <polygon points="32,7 18,22 46,22" fill="#facc15" stroke="#fff" stroke-width="1.5"/>
      <polygon points="32,57 18,42 46,42" fill="#facc15" stroke="#fff" stroke-width="1.5"/>
      <rect x="22" y="20" width="20" height="24" rx="10" fill="url(#rvB)" stroke="#fff" stroke-width="2"/>
      <circle cx="32" cy="32" r="4.5" fill="#fef08a"/>
    </svg>
  `,
  disco: `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <radialGradient id="dsB" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="35%" stop-color="#fde047"/>
          <stop offset="70%" stop-color="#ec4899"/>
          <stop offset="100%" stop-color="#4c1d95"/>
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="23" fill="url(#dsB)" stroke="#fef08a" stroke-width="2.5"/>
      <polygon points="32,10 38,26 54,32 38,38 32,54 26,38 10,32 26,26" fill="rgba(255,255,255,.78)"/>
    </svg>
  `
};

class Game {
  constructor() {
    this.sound = new SoundEngine();
    this.starsMap = JSON.parse(localStorage.getItem('ck_stars') || '{}');
    this.coins = parseInt(localStorage.getItem('ck_coins') || '200', 10) || 200;
    this.bestScore = parseInt(localStorage.getItem('ck_best') || '0', 10) || 0;
    this.tools = { hammer: 3, bomb: 2, shuffle: 2 };
    this.activeTool = null;
    this.selected = null;
    this.dragState = null;
    this.busy = false;
    this.combo = 0;
    this.activeWorld = WORLDS[0].id;

    this.levelIndex = this.loadProgress();
    this.bindUI();
    this.bindBoardInput();
    this.startLevel(this.levelIndex);
  }

  loadProgress() {
    const saved = parseInt(localStorage.getItem('ck_level') || '0', 10);
    return isNaN(saved) || saved < 0 || saved >= LEVELS.length ? 0 : saved;
  }

  saveProgress(idx) {
    localStorage.setItem('ck_level', String(idx));
    localStorage.setItem('ck_stars', JSON.stringify(this.starsMap));
    localStorage.setItem('ck_coins', String(this.coins));
    localStorage.setItem('ck_best', String(this.bestScore));
  }

  startLevel(idx) {
    this.levelIndex = idx % LEVELS.length;
    this.level = LEVELS[this.levelIndex];
    this.board = new Board(this.level);
    this.moves = this.level.moves;
    this.score = 0;
    this.combo = 0;
    this.collected = {};
    this.activeTool = null;
    this.selected = null;
    this.dragState = null;
    this.busy = false;
    document.getElementById('modal').classList.add('hidden');
    this.render();
  }

  bindUI() {
    document.getElementById('btn-sound').addEventListener('click', () => {
      const muted = this.sound.toggleMute();
      document.getElementById('btn-sound').textContent = muted ? '🔇' : '🔊';
    });
    document.getElementById('btn-sound').textContent = this.sound.muted ? '🔇' : '🔊';

    document.getElementById('btn-daily').addEventListener('click', () => this.openDaily());
    document.getElementById('close-daily').addEventListener('click', () => document.getElementById('daily-modal').classList.add('hidden'));
    document.getElementById('btn-play').addEventListener('click', () => document.getElementById('start-modal').classList.add('hidden'));
    document.getElementById('btn-start-map').addEventListener('click', () => {
      document.getElementById('start-modal').classList.add('hidden');
      this.openMap();
    });
    document.getElementById('btn-map').addEventListener('click', () => this.openMap());
    document.getElementById('close-map').addEventListener('click', () => {
      document.getElementById('map-modal').classList.add('hidden');
    });

    document.querySelectorAll('.tool[data-tool]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (this.busy) return;
        const tool = btn.dataset.tool;
        if (tool === 'reset') return this.startLevel(this.levelIndex);
        if (tool === 'shuffle') {
          if (this.tools.shuffle > 0) {
            this.tools.shuffle--;
            this.board.shuffleColors();
            this.sound.swap();
            this.render();
          }
          return;
        }
        if (this.tools[tool] > 0) {
          this.selected = null;
          this.activeTool = this.activeTool === tool ? null : tool;
          this.updateToolButtons();
          this.render();
        }
      });
    });
  }


  getDailyState() {
    const raw = JSON.parse(localStorage.getItem('ck_daily') || '{}');
    const todayKey = new Date().toISOString().slice(0, 10);
    return {
      streak: raw.streak || 0,
      lastClaim: raw.lastClaim || '',
      todayKey
    };
  }

  openDaily() {
    const st = this.getDailyState();
    const already = st.lastClaim === st.todayKey;
    const rewards = [50, 75, 100, 125, 150, 200, 300];
    const nextDayIdx = already ? Math.max(0, (st.streak - 1) % 7) : (st.streak % 7);

    document.getElementById('daily-status').textContent = already
      ? 'تم استلام مكافأة اليوم بنجاح. عد غداً للمزيد!'
      : `مكافأة اليوم ${nextDayIdx + 1}: +${rewards[nextDayIdx]} 🪙`;

    const daysEl = document.getElementById('daily-days');
    daysEl.innerHTML = rewards.map((amt, i) => {
      const isClaimed = i < st.streak;
      const isToday = i === nextDayIdx;
      return `<div class="daily-day ${isClaimed ? 'claimed' : ''} ${isToday ? 'today' : ''}">يوم ${i + 1}<br>+${amt}</div>`;
    }).join('');

    const claimBtn = document.getElementById('btn-claim-daily');
    claimBtn.disabled = already;
    claimBtn.textContent = already ? 'تم الاستلام' : 'استلام المكافأة';
    claimBtn.onclick = () => {
      if (already) return;
      const amt = rewards[nextDayIdx];
      this.coins += amt;
      localStorage.setItem('ck_daily', JSON.stringify({ streak: st.streak + 1, lastClaim: st.todayKey }));
      this.saveProgress(this.levelIndex);
      this.sound.win();
      this.render();
      this.openDaily();
    };
    document.getElementById('daily-modal').classList.remove('hidden');
  }

  openMap() {
    const tabsEl = document.getElementById('world-tabs');
    tabsEl.innerHTML = WORLDS.map(w => `
      <button class="world-tab ${w.id === this.activeWorld ? 'active' : ''}" data-world="${w.id}" type="button">${w.name}</button>
    `).join('');
    tabsEl.querySelectorAll('.world-tab').forEach(b => {
      b.addEventListener('click', () => {
        this.activeWorld = b.dataset.world;
        this.openMap();
      });
    });

    const worldObj = WORLDS.find(w => w.id === this.activeWorld) || WORLDS[0];
    const gridEl = document.getElementById('level-grid');
    const lvls = LEVELS.filter(l => l.id >= worldObj.range[0] && l.id <= worldObj.range[1]);
    gridEl.innerHTML = lvls.map(l => {
      const idx = LEVELS.findIndex(x => x.id === l.id);
      const stars = this.starsMap[l.id] || 0;
      return `
        <button class="lvl-btn ${idx === this.levelIndex ? 'current' : ''}" data-idx="${idx}" type="button">
          <span>${l.id}</span>
          <span class="lvl-stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>
        </button>
      `;
    }).join('');
    gridEl.querySelectorAll('.lvl-btn').forEach(b => {
      b.addEventListener('click', () => {
        document.getElementById('map-modal').classList.add('hidden');
        this.startLevel(parseInt(b.dataset.idx, 10));
      });
    });
    document.getElementById('map-modal').classList.remove('hidden');
  }

  getCellEl(r, c) {
    return document.querySelector(`.cell[data-r="${r}"][data-c="${c}"]`);
  }

  getStepPx() {
    const sample = document.querySelector('.cell:not(.empty)');
    if (!sample) return 48;
    return sample.getBoundingClientRect().width + 5;
  }

  spawnFX(events, scoreGain, anchorCoord) {
    const fx = document.getElementById('fx-layer');
    if (!fx) return;
    const fxRect = fx.getBoundingClientRect();

    events.forEach(ev => {
      const el = this.getCellEl(ev.r, ev.c);
      if (!el) return;
      const r = el.getBoundingClientRect();
      const cx = r.left - fxRect.left + r.width / 2;
      const cy = r.top - fxRect.top + r.height / 2;

      if (ev.type === 'rocket_h') {
        const d = document.createElement('div');
        d.className = 'fx-beam-h';
        d.style.top = `${cy}px`;
        fx.appendChild(d);
        setTimeout(() => d.remove(), 360);
      } else if (ev.type === 'rocket_v') {
        const d = document.createElement('div');
        d.className = 'fx-beam-v';
        d.style.left = `${cx}px`;
        fx.appendChild(d);
        setTimeout(() => d.remove(), 360);
      } else if (ev.type === 'barrel' || ev.type === 'tnt') {
        const d = document.createElement('div');
        d.className = 'fx-blast';
        const size = r.width * 3.4;
        d.style.width = `${size}px`;
        d.style.height = `${size}px`;
        d.style.left = `${cx}px`;
        d.style.top = `${cy}px`;
        fx.appendChild(d);
        setTimeout(() => d.remove(), 440);
      }
    });

    if (scoreGain > 0 && anchorCoord) {
      const el = this.getCellEl(anchorCoord[0], anchorCoord[1]);
      if (el) {
        const r = el.getBoundingClientRect();
        const tag = document.createElement('div');
        tag.className = 'fx-score';
        tag.textContent = `+${scoreGain}`;
        tag.style.left = `${r.left - fxRect.left + r.width / 2}px`;
        tag.style.top = `${r.top - fxRect.top + r.height / 2}px`;
        fx.appendChild(tag);
        setTimeout(() => tag.remove(), 780);
      }
    }
  }

  showComboToast(combo) {
    const toast = document.getElementById('combo-toast');
    if (combo < 2) { toast.classList.add('hidden'); return; }
    toast.textContent = `⚡ سلسلة ×${combo}`;
    toast.classList.remove('hidden');
    clearTimeout(this.comboTimer);
    this.comboTimer = setTimeout(() => toast.classList.add('hidden'), 900);
  }

  bindBoardInput() {
    const boardEl = document.getElementById('board');

    const startDrag = (clientX, clientY, pointerId = null) => {
      if (this.busy || this.moves <= 0) return;
      const rect = boardEl.getBoundingClientRect();
      const relX = clientX - rect.left, relY = clientY - rect.top;
      if (relX < 0 || relY < 0 || relX > rect.width || relY > rect.height) return;

      const c = Math.floor(relX / (rect.width / this.board.cols));
      const r = Math.floor(relY / (rect.height / this.board.rows));
      if (!this.board.inBounds(r, c)) return;
      const cell = this.board.grid[r][c];
      if (!cell || cell.kind === 'empty') return;

      if (this.activeTool === 'hammer') {
        this.tools.hammer--;
        this.activeTool = null;
        this.updateToolButtons();
        this.sound.pop(2);
        this.resolveMove([[r, c]], false, []);
        return;
      }

      if (this.activeTool === 'bomb') {
        this.tools.bomb--;
        this.activeTool = null;
        this.updateToolButtons();
        const cleared = new Set(), events = [];
        Boosters.trigger(this.board, r, c, 'barrel', cleared, new Set(), events);
        this.sound.boom();
        this.resolveMove([...cleared].map(k => k.split(',').map(Number)), false, events);
        return;
      }

      const step = this.getStepPx();
      const sourceEl = this.getCellEl(r, c);
      if (sourceEl) {
        sourceEl.classList.add('dragging');
        sourceEl.style.transform = 'translate3d(0,0,0) scale(1.12)';
      }

      this.dragState = {
        pointerId, r, c, startX: clientX, startY: clientY,
        step, axis: null, target: null, sourceEl, targetEl: null, committed: false
      };
    };

    const moveDrag = (clientX, clientY, pointerId = null) => {
      const st = this.dragState;
      if (!st || st.committed || this.busy) return;
      if (pointerId !== null && st.pointerId !== null && pointerId !== st.pointerId) return;

      const dx = clientX - st.startX, dy = clientY - st.startY;
      if (!st.axis && (Math.abs(dx) > 4 || Math.abs(dy) > 4)) st.axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';

      let offset = 0, nr = st.r, nc = st.c;
      if (st.axis === 'x') {
        const sign = dx >= 0 ? 1 : -1;
        nc = st.c + sign;
        if (!this.board.inBounds(nr, nc) || this.board.grid[nr][nc].kind === 'empty') {
          offset = Math.max(-st.step * 0.25, Math.min(st.step * 0.25, dx));
        } else {
          offset = Math.max(-st.step, Math.min(st.step, dx));
          st.target = { r: nr, c: nc };
        }
      } else if (st.axis === 'y') {
        const sign = dy >= 0 ? 1 : -1;
        nr = st.r + sign;
        if (!this.board.inBounds(nr, nc) || this.board.grid[nr][nc].kind === 'empty') {
          offset = Math.max(-st.step * 0.25, Math.min(st.step * 0.25, dy));
        } else {
          offset = Math.max(-st.step, Math.min(st.step, dy));
          st.target = { r: nr, c: nc };
        }
      }

      if (st.sourceEl) {
        st.sourceEl.style.transform = st.axis === 'x'
          ? `translate3d(${offset}px,0,0) scale(1.12)`
          : (st.axis === 'y' ? `translate3d(0,${offset}px,0) scale(1.12)` : 'scale(1.12)');
      }

      const nextEl = st.target ? this.getCellEl(st.target.r, st.target.c) : null;
      if (st.targetEl && st.targetEl !== nextEl) {
        st.targetEl.style.transform = '';
        st.targetEl.classList.remove('drag-neighbor');
        st.targetEl = null;
      }
      if (nextEl) {
        nextEl.classList.add('drag-neighbor');
        nextEl.style.transform = st.axis === 'x' ? `translate3d(${-offset}px,0,0)` : `translate3d(0,${-offset}px,0)`;
        st.targetEl = nextEl;
      }

      if (st.target && Math.abs(offset) >= st.step * 0.5) {
        st.committed = true;
        const { r: r1, c: c1, target } = st;
        this.clearDragVisuals();
        this.dragState = null;
        this.selected = null;
        this.animateSwapAndCommit(r1, c1, target.r, target.c);
      }
    };

    const endDrag = (clientX, clientY, pointerId = null) => {
      const st = this.dragState;
      if (!st) return;
      if (pointerId !== null && st.pointerId !== null && pointerId !== st.pointerId) return;
      const dist = Math.hypot(clientX - st.startX, clientY - st.startY);
      const target = st.target, r1 = st.r, c1 = st.c;
      this.clearDragVisuals();
      this.dragState = null;
      if (st.committed) return;
      if (dist < 10) this.onCellTap(r1, c1);
      else if (target) {
        this.selected = null;
        this.animateSwapAndCommit(r1, c1, target.r, target.c);
      }
    };

    boardEl.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try { boardEl.setPointerCapture(e.pointerId); } catch (_) {}
      startDrag(e.clientX, e.clientY, e.pointerId);
    });
    boardEl.addEventListener('pointermove', (e) => {
      e.preventDefault();
      moveDrag(e.clientX, e.clientY, e.pointerId);
    });
    const finish = (e) => { e.preventDefault(); endDrag(e.clientX, e.clientY, e.pointerId); };
    boardEl.addEventListener('pointerup', finish);
    boardEl.addEventListener('pointercancel', finish);
  }

  clearDragVisuals() {
    const st = this.dragState;
    if (!st) return;
    if (st.sourceEl) { st.sourceEl.classList.remove('dragging'); st.sourceEl.style.transform = ''; }
    if (st.targetEl) { st.targetEl.classList.remove('drag-neighbor'); st.targetEl.style.transform = ''; }
  }

  animateSwapAndCommit(r1, c1, r2, c2) {
    if (this.busy) return;
    this.busy = true;
    this.sound.swap();
    const el1 = this.getCellEl(r1, c1), el2 = this.getCellEl(r2, c2);
    const step = this.getStepPx();
    const dx = (c2 - c1) * step, dy = (r2 - r1) * step;
    if (el1 && el2) {
      el1.classList.add('swap-move');
      el2.classList.add('swap-move');
      requestAnimationFrame(() => {
        el1.style.transform = `translate3d(${dx}px,${dy}px,0) scale(1.06)`;
        el2.style.transform = `translate3d(${-dx}px,${-dy}px,0) scale(1.06)`;
      });
      setTimeout(() => this.trySwap(r1, c1, r2, c2), 205);
    } else {
      this.trySwap(r1, c1, r2, c2);
    }
  }

  updateToolButtons() {
    document.querySelectorAll('.tool[data-tool]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tool === this.activeTool);
    });
    document.getElementById('hammer-count').textContent = this.tools.hammer;
    document.getElementById('bomb-count').textContent = this.tools.bomb;
    document.getElementById('shuffle-count').textContent = this.tools.shuffle;
  }

  onCellTap(r, c) {
    const cell = this.board.grid[r][c];
    if (cell && cell.kind === 'piece' && cell.booster && !this.selected) {
      const cleared = new Set(), events = [];
      Boosters.trigger(this.board, r, c, cell.booster, cleared, new Set(), events);
      this.sound.boom();
      this.resolveMove([...cleared].map(k => k.split(',').map(Number)), true, events);
      return;
    }
    if (!this.selected) { this.selected = { r, c }; this.render(); return; }
    if (this.selected.r === r && this.selected.c === c) { this.selected = null; this.render(); return; }
    if (!this.board.areAdjacent(this.selected.r, this.selected.c, r, c)) { this.selected = { r, c }; this.render(); return; }
    const { r: r1, c: c1 } = this.selected;
    this.selected = null;
    this.animateSwapAndCommit(r1, c1, r, c);
  }

  trySwap(r1, c1, r2, c2) {
    const a = this.board.grid[r1][c1], b = this.board.grid[r2][c2];
    if (!a || !b || a.kind !== 'piece' || b.kind !== 'piece') { this.busy = false; return; }

    this.swapCells(r1, c1, r2, c2);
    const runs = this.board.findMatch3Runs();
    const clusters = this.board.findConnectedClusters(5);

    if (runs.length > 0 || clusters.length > 0) {
      this.moves--;
      this.combo = 0;
      this.pulseAvatar();
      this.processMatches(runs, clusters, { r: r2, c: c2 });
      return;
    }

    this.swapCells(r1, c1, r2, c2);
    this.sound.invalid();
    this.render();
    this.shakeCells([[r1, c1], [r2, c2]]);
    this.busy = false;
  }

  processMatches(runs, clusters, pivot) {
    this.busy = true;
    this.combo++;
    this.showComboToast(this.combo);

    const cleared = new Set();
    const spawns = [];
    const usedAnchors = new Set();
    const events = [];

    runs.forEach(run => run.cells.forEach(([r, c]) => cleared.add(`${r},${c}`)));

    clusters.forEach(cluster => {
      cluster.cells.forEach(([r, c]) => cleared.add(`${r},${c}`));
      const anchor = cluster.cells.find(([r, c]) => r === pivot.r && c === pivot.c) || cluster.cells[0];
      const key = `${anchor[0]},${anchor[1]}`;
      if (usedAnchors.has(key)) return;
      usedAnchors.add(key);

      if (cluster.cells.length >= 6) {
        const type = Math.random() < 0.5 ? 'rocket_h' : 'rocket_v';
        spawns.push({ r: anchor[0], c: anchor[1], type, color: cluster.color });
      } else if (cluster.cells.length === 5) {
        spawns.push({ r: anchor[0], c: anchor[1], type: 'barrel', color: cluster.color });
      }
    });

    const coords = [...cleared].map(k => k.split(',').map(Number));
    this.sound.pop(this.combo);
    this.animateClear(coords);

    const gain = coords.length * 25 * this.combo;
    this.spawnFX(events, gain, coords[0]);

    setTimeout(() => {
      this.applyClearAndGravity(coords, spawns, gain);
      const nextRuns = this.board.findMatch3Runs();
      const nextClusters = this.board.findConnectedClusters(5);
      if (nextRuns.length > 0 || nextClusters.length > 0) {
        const fallback = nextClusters[0]?.cells[0] || nextRuns[0]?.cells[0] || pivot;
        this.processMatches(nextRuns, nextClusters, { r: fallback[0], c: fallback[1] });
      } else {
        this.busy = false;
        this.render();
        this.checkEnd();
      }
    }, 185);
  }

  shakeCells(coords) {
    coords.forEach(([r, c]) => {
      const el = this.getCellEl(r, c);
      if (el) { el.classList.add('invalid-shake'); setTimeout(() => el.classList.remove('invalid-shake'), 300); }
    });
  }

  pulseAvatar() {
    const av = document.getElementById('avatar');
    av.classList.add('pop');
    setTimeout(() => av.classList.remove('pop'), 190);
  }

  swapCells(r1, c1, r2, c2) {
    const tmp = this.board.grid[r1][c1];
    this.board.grid[r1][c1] = this.board.grid[r2][c2];
    this.board.grid[r2][c2] = tmp;
  }

  animateClear(coords) {
    coords.forEach(([r, c]) => {
      const el = this.getCellEl(r, c);
      if (el) el.classList.add('pop-clear');
    });
  }

  resolveMove(cells, spendMove, events) {
    this.busy = true;
    this.animateClear(cells);
    const gain = cells.length * 30;
    this.spawnFX(events, gain, cells[0]);
    setTimeout(() => {
      this.applyClearAndGravity(cells, [], gain);
      if (spendMove) this.moves--;
      this.busy = false;
      this.render();
      this.checkEnd();
    }, 160);
  }

  applyClearAndGravity(cells, spawns, gain = 0) {
    this.score += gain;
    if (this.score > this.bestScore) this.bestScore = this.score;

    cells.forEach(([r, c]) => {
      const cell = this.board.grid[r][c];
      if (!cell || cell.kind !== 'piece') return;
      if (cell.grass) {
        this.collected.grass = (this.collected.grass || 0) + 1;
        cell.grass = false;
      }
      this.board.grid[r][c] = { kind: 'cleared' };
    });

    spawns.forEach(sp => {
      if (this.board.inBounds(sp.r, sp.c)) {
        this.board.grid[sp.r][sp.c] = {
          kind: 'piece',
          color: sp.color ?? 0,
          booster: sp.type,
          grass: false,
          dropped: true
        };
      }
    });

    this.board.applyGravity();
    this.saveProgress(this.levelIndex);
    this.render();
  }

  checkEnd() {
    const done = Object.entries(this.level.targets).every(([k, v]) => (this.collected[k] || 0) >= v);
    if (done) {
      this.sound.win();
      const stars = this.moves >= 10 ? 3 : (this.moves >= 4 ? 2 : 1);
      this.starsMap[this.level.id] = Math.max(this.starsMap[this.level.id] || 0, stars);
      const reward = 200 + this.moves * 15;
      this.coins += reward;
      const next = (this.levelIndex + 1) % LEVELS.length;
      this.saveProgress(next);

      document.getElementById('modal-icon').textContent = '👑';
      document.getElementById('modal-title').textContent = 'ممتاز!';
      document.getElementById('modal-stars').textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
      document.getElementById('modal-sub').textContent = `المرحلة ${this.level.id} — النتيجة ${this.score}`;
      document.getElementById('modal-reward').textContent = `+${reward} 🪙`;
      const primary = document.getElementById('modal-primary');
      primary.textContent = 'المرحلة التالية';
      primary.onclick = () => this.startLevel(next);
      document.getElementById('modal-secondary').onclick = () => this.startLevel(this.levelIndex);
      document.getElementById('modal').classList.remove('hidden');
    } else if (this.moves <= 0) {
      document.getElementById('modal-icon').textContent = '💔';
      document.getElementById('modal-title').textContent = 'انتهت الحركات';
      document.getElementById('modal-stars').textContent = '☆☆☆';
      document.getElementById('modal-sub').textContent = `المرحلة ${this.level.id}`;
      document.getElementById('modal-reward').textContent = `أفضل نتيجة: ${this.bestScore}`;
      const primary = document.getElementById('modal-primary');
      primary.textContent = 'إعادة المحاولة';
      primary.onclick = () => this.startLevel(this.levelIndex);
      document.getElementById('modal-secondary').onclick = () => this.openMap();
      document.getElementById('modal').classList.remove('hidden');
    }
  }

  render() {
    const boardEl = document.getElementById('board');
    boardEl.style.gridTemplateColumns = `repeat(${this.board.cols}, 1fr)`;
    boardEl.innerHTML = '';

    for (let r = 0; r < this.board.rows; r++) {
      for (let c = 0; c < this.board.cols; c++) {
        const cell = this.board.grid[r][c];
        const div = document.createElement('div');
        div.className = 'cell';
        div.dataset.r = r;
        div.dataset.c = c;
        if (this.selected?.r === r && this.selected?.c === c) div.classList.add('selected');

        if (!cell || cell.kind === 'empty') {
          div.classList.add('empty');
        } else {
          if (cell.dropped) { div.classList.add('drop-in'); cell.dropped = false; }
          if (cell.grass) div.classList.add('grass');
          if (cell.booster && BOOSTER_SVG[cell.booster]) {
            div.classList.add(cell.booster);
            div.innerHTML = BOOSTER_SVG[cell.booster];
          } else {
            div.innerHTML = renderGemSVG(cell.color);
          }
        }
        boardEl.appendChild(div);
      }
    }

    document.getElementById('moves').textContent = this.moves;
    document.getElementById('score').textContent = this.score;
    document.getElementById('best-score').textContent = this.bestScore;
    document.getElementById('coins').textContent = this.coins;
    document.getElementById('start-coins').textContent = this.coins;
    const totalStars = Object.values(this.starsMap).reduce((a, b) => a + b, 0);
    document.getElementById('start-stars').textContent = totalStars;
    document.getElementById('level-badge').textContent = `المرحلة ${this.level.id}`;
    this.updateToolButtons();

    document.getElementById('targets').innerHTML = Object.entries(this.level.targets)
      .map(([k, need]) => {
        const cur = this.collected[k] || 0;
        return `<span class="target-pill ${cur >= need ? 'done' : ''}">${TARGET_LABELS[k] || k} ${cur}/${need}</span>`;
      }).join('');
  }
}

window.addEventListener('DOMContentLoaded', () => new Game());
