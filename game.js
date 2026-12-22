const TARGET_LABELS = { grass: 'عشب', boss: 'ضرر الزعيم' };

// أيقونات SVG ثلاثية الأبعاد للبرميل والسهم والجوهرة الملونة
const SVG_ICONS = {
  barrel: `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="bgBody" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#9a3412"/>
          <stop offset="32%" stop-color="#f97316"/>
          <stop offset="65%" stop-color="#ea580c"/>
          <stop offset="100%" stop-color="#7c2d12"/>
        </linearGradient>
        <linearGradient id="bgRing" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#4b5563"/>
          <stop offset="40%" stop-color="#f3f4f6"/>
          <stop offset="100%" stop-color="#374151"/>
        </linearGradient>
        <radialGradient id="bgSpark" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fff"/>
          <stop offset="45%" stop-color="#fde047"/>
          <stop offset="100%" stop-color="#ef4444" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <path d="M32 14 C36 6, 44 6, 46 12" fill="none" stroke="#a16207" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="46" cy="11" r="8" fill="url(#bgSpark)"/>
      <rect x="14" y="14" width="36" height="40" rx="11" fill="url(#bgBody)" stroke="#fde68a" stroke-width="2"/>
      <rect x="13" y="21" width="38" height="5" rx="2.5" fill="url(#bgRing)"/>
      <rect x="13" y="42" width="38" height="5" rx="2.5" fill="url(#bgRing)"/>
      <text x="32" y="38.5" text-anchor="middle" font-size="13" font-weight="900" fill="#fef08a" stroke="#7c2d12" stroke-width="1">TNT</text>
    </svg>
  `,
  rocket_h: `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="rhGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#e0f2fe"/>
          <stop offset="45%" stop-color="#38bdf8"/>
          <stop offset="100%" stop-color="#1d4ed8"/>
        </linearGradient>
        <linearGradient id="rhTip" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fef08a"/>
          <stop offset="100%" stop-color="#f59e0b"/>
        </linearGradient>
      </defs>
      <polygon points="8,32 22,19 22,45" fill="url(#rhTip)" stroke="#fff" stroke-width="1.5"/>
      <polygon points="56,32 42,19 42,45" fill="url(#rhTip)" stroke="#fff" stroke-width="1.5"/>
      <rect x="20" y="23" width="24" height="18" rx="9" fill="url(#rhGrad)" stroke="#fff" stroke-width="2"/>
      <circle cx="32" cy="32" r="4" fill="#fde047"/>
    </svg>
  `,
  rocket_v: `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="rvGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#e0f2fe"/>
          <stop offset="45%" stop-color="#38bdf8"/>
          <stop offset="100%" stop-color="#1d4ed8"/>
        </linearGradient>
        <linearGradient id="rvTip" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fef08a"/>
          <stop offset="100%" stop-color="#f59e0b"/>
        </linearGradient>
      </defs>
      <polygon points="32,8 19,22 45,22" fill="url(#rvTip)" stroke="#fff" stroke-width="1.5"/>
      <polygon points="32,56 19,42 45,42" fill="url(#rvTip)" stroke="#fff" stroke-width="1.5"/>
      <rect x="23" y="20" width="18" height="24" rx="9" fill="url(#rvGrad)" stroke="#fff" stroke-width="2"/>
      <circle cx="32" cy="32" r="4" fill="#fde047"/>
    </svg>
  `,
  disco: `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <radialGradient id="dsCore" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#fff"/>
          <stop offset="30%" stop-color="#fde047"/>
          <stop offset="65%" stop-color="#ec4899"/>
          <stop offset="100%" stop-color="#4c1d95"/>
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="22" fill="url(#dsCore)" stroke="#fde68a" stroke-width="2.5"/>
      <polygon points="32,12 37,27 52,32 37,37 32,52 27,37 12,32 27,27" fill="rgba(255,255,255,.7)"/>
    </svg>
  `
};

class Game {
  constructor() {
    this.levelIndex = this.loadProgress();
    this.maxUnlocked = Math.max(1, Number(localStorage.getItem('color_kingdom_unlocked') || '1'));
    this.coins = Math.max(0, Number(localStorage.getItem('color_kingdom_coins') || '250'));
    this.dailyClaimed = localStorage.getItem('color_kingdom_daily') || '';
    this.bossDamage = 0;
    this.tools = { hammer: 3, bomb: 2 };
    this.activeTool = null;
    this.selected = null;
    this.dragState = null;
    this.busy = false;
    this.score = 0;
    this.bestScore = parseInt(localStorage.getItem('color_kingdom_best') || '0', 10) || 0;
    this.trophyPoints = Math.max(0, Number(localStorage.getItem('color_kingdom_trophies') || '0'));
    this.xp = Math.max(0, Number(localStorage.getItem('color_kingdom_xp') || '0'));
    this.petLevel = Math.max(1, Number(localStorage.getItem('color_kingdom_pet_level') || '1'));
    this.eventProgress = Math.max(0, Number(localStorage.getItem('color_kingdom_event') || '0'));
    this.bindUI();
    this.bindBoardInput();
    this.startLevel(this.levelIndex);
  }

  loadProgress() {
    const saved = parseInt(localStorage.getItem('color_kingdom_level') || '0', 10);
    return isNaN(saved) || saved < 0 || saved >= LEVELS.length ? 0 : saved;
  }

  saveProgress(idx) {
    localStorage.setItem('color_kingdom_level', String(idx));
  }

  startLevel(idx, previewMode = false) {
    this.previewMode = !!previewMode;
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, idx));
    this.level = LEVELS[this.levelIndex];
    this.bossDamage = 0;
    this.board = new Board(this.level);
    this.moves = this.level.moves;
    this.score = 0;
    this.collected = {};
    this.activeTool = null;
    this.selected = null;
    this.dragState = null;
    this.busy = false;
    document.getElementById('modal').classList.add('hidden');
    this.updateWallet();
    this.render();
  }

  bindUI() {
    document.querySelectorAll('[data-panel]').forEach(btn => btn.addEventListener('click', () => this.openPanel(btn.dataset.panel)));
    document.getElementById('panel-close').addEventListener('click', () => this.closePanel());
    document.getElementById('panel-modal').addEventListener('click', e => { if (e.target.id === 'panel-modal') this.closePanel(); });
    document.querySelectorAll('.tool[data-tool]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (this.busy) return;
        const tool = btn.dataset.tool;
        if (tool === 'reset') return this.startLevel(this.levelIndex);
        if (tool === 'shuffle') {
          this.board.shuffleColors();
          this.render();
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

  getCellEl(r, c) {
    return document.querySelector(`.cell[data-r="${r}"][data-c="${c}"]`);
  }

  getStepPx(axis = 'x', r = null, c = null) {
    if (r !== null && c !== null) {
      const here = this.getCellEl(r, c);
      const next = axis === 'x' ? this.getCellEl(r, c + 1) : this.getCellEl(r + 1, c);
      if (here && next) {
        const a = here.getBoundingClientRect();
        const b = next.getBoundingClientRect();
        return axis === 'x'
          ? Math.abs((b.left + b.width / 2) - (a.left + a.width / 2))
          : Math.abs((b.top + b.height / 2) - (a.top + a.height / 2));
      }
    }
    const boardEl = document.getElementById('board');
    if (boardEl) {
      const rect = boardEl.getBoundingClientRect();
      return axis === 'x' ? rect.width / this.board.cols : rect.height / this.board.rows;
    }
    return 48;
  }

  spawnBoosterFX(r, c, type) {
    const fx = document.getElementById('fx-layer');
    const el = this.getCellEl(r, c);
    if (!fx || !el) return;
    const fxRect = fx.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    const cx = elRect.left - fxRect.left + elRect.width / 2;
    const cy = elRect.top - fxRect.top + elRect.height / 2;

    if (type === 'rocket_h') {
      const b = document.createElement('div');
      b.className = 'fx-beam-h';
      b.style.top = `${cy}px`;
      fx.appendChild(b);
      setTimeout(() => b.remove(), 350);
    } else if (type === 'rocket_v') {
      const b = document.createElement('div');
      b.className = 'fx-beam-v';
      b.style.left = `${cx}px`;
      fx.appendChild(b);
      setTimeout(() => b.remove(), 350);
    } else if (type === 'barrel' || type === 'tnt') {
      const d = elRect.width * 3.2;
      const blast = document.createElement('div');
      blast.className = 'fx-blast';
      blast.style.width = `${d}px`;
      blast.style.height = `${d}px`;
      blast.style.left = `${cx}px`;
      blast.style.top = `${cy}px`;
      fx.appendChild(blast);
      setTimeout(() => blast.remove(), 400);
    }
  }

  bindBoardInput() {
    const boardEl = document.getElementById('board');

    const startDrag = (clientX, clientY, pointerId = null) => {
      if (this.busy || this.moves <= 0) return;

      // Resolve the exact cell under the finger. Dividing the board rectangle
      // by row/column counts is inaccurate when CSS grid gaps are present.
      const hit = document.elementFromPoint(clientX, clientY);
      const hitCell = hit && hit.closest ? hit.closest('.cell') : null;
      if (!hitCell || !boardEl.contains(hitCell)) return;
      const r = Number(hitCell.dataset.r);
      const c = Number(hitCell.dataset.c);
      if (!this.board.inBounds(r, c)) return;

      const cell = this.board.grid[r][c];
      if (!cell || cell.kind === 'empty') return;

      if (this.activeTool === 'hammer') {
        this.tools.hammer--;
        this.activeTool = null;
        this.updateToolButtons();
        this.resolveMove([[r, c]], false);
        return;
      }

      if (this.activeTool === 'bomb') {
        this.tools.bomb--;
        this.activeTool = null;
        this.updateToolButtons();
        this.spawnBoosterFX(r, c, 'barrel');
        const cleared = new Set();
        Boosters.trigger(this.board, r, c, 'barrel', cleared);
        this.resolveMove([...cleared].map(k => k.split(',').map(Number)), false);
        return;
      }

      const sourceEl = this.getCellEl(r, c);
      if (!sourceEl) return;
      const rect = sourceEl.getBoundingClientRect();

      // A floating visual clone follows the finger. The real grid cell stays
      // in its own slot, preventing it from painting over rows below it.
      const dragGhost = sourceEl.cloneNode(true);
      dragGhost.classList.remove('dragging', 'drag-neighbor', 'swap-move');
      Object.assign(dragGhost.style, {
        position: 'fixed',
        left: `${rect.left}px`,
        top: `${rect.top}px`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
        margin: '0',
        zIndex: '9999',
        pointerEvents: 'none',
        transform: 'translate3d(0,0,0)',
        transition: 'none',
        opacity: '0.98'
      });
      document.body.appendChild(dragGhost);
      sourceEl.classList.add('drag-origin');
      sourceEl.style.opacity = '0.28';

      this.dragState = {
        pointerId, r, c, startX: clientX, startY: clientY,
        axis: null, target: null, sourceEl, targetEl: null,
        dragGhost, committed: false, moved: false
      };
    };

    const moveDrag = (clientX, clientY, pointerId = null) => {
      const st = this.dragState;
      if (!st || st.committed || this.busy) return;
      if (pointerId !== null && st.pointerId !== null && pointerId !== st.pointerId) return;

      const dx = clientX - st.startX;
      const dy = clientY - st.startY;
      if (!st.axis && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) {
        st.axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
        st.moved = true;
      }
      if (!st.axis) return;

      const stepX = this.getStepPx('x', st.r, st.c);
      const stepY = this.getStepPx('y', st.r, st.c);
      const step = st.axis === 'x' ? stepX : stepY;
      const raw = st.axis === 'x' ? dx : dy;
      const sign = raw >= 0 ? 1 : -1;
      const nr = st.r + (st.axis === 'y' ? sign : 0);
      const nc = st.c + (st.axis === 'x' ? sign : 0);
      const inBounds = this.board.inBounds(nr, nc);
      const nextCell = inBounds ? this.board.grid[nr][nc] : null;
      const validNeighbor = !!nextCell && nextCell.kind === 'piece';
      const offset = validNeighbor
        ? Math.max(-step, Math.min(step, raw))
        : Math.max(-step * 0.18, Math.min(step * 0.18, raw));

      if (st.dragGhost) {
        st.dragGhost.style.transform = `translate3d(${st.axis === 'x' ? offset : 0}px,${st.axis === 'y' ? offset : 0}px,0)`;
      }

      const nextTargetEl = validNeighbor ? this.getCellEl(nr, nc) : null;
      if (st.targetEl && st.targetEl !== nextTargetEl) {
        st.targetEl.style.transform = '';
        st.targetEl.classList.remove('drag-neighbor');
        st.targetEl = null;
      }

      st.target = validNeighbor ? { r: nr, c: nc } : null;
      if (nextTargetEl) {
        st.targetEl = nextTargetEl;
        nextTargetEl.classList.add('drag-neighbor');
        // The neighboring tile yields by the same measured grid pitch.
        const opposite = -offset;
        nextTargetEl.style.transform = st.axis === 'x'
          ? `translate3d(${opposite}px,0,0)`
          : `translate3d(0,${opposite}px,0)`;
      }
    };

    const endDrag = (clientX, clientY, pointerId = null, cancelled = false) => {
      const st = this.dragState;
      if (!st) return;
      if (!cancelled) moveDrag(clientX, clientY, pointerId);
      if (pointerId !== null && st.pointerId !== null && pointerId !== st.pointerId) return;

      const movedDist = Math.hypot(clientX - st.startX, clientY - st.startY);
      const target = st.target;
      const r1 = st.r, c1 = st.c;
      this.clearDragVisuals();
      this.dragState = null;

      if (st.committed || cancelled) {
        this.render();
        return;
      }
      if (movedDist < 10) {
        this.onCellTap(r1, c1);
      } else if (target && st.axis) {
        const delta = st.axis === 'x'
          ? Math.abs(clientX - st.startX)
          : Math.abs(clientY - st.startY);
        const threshold = (st.axis === 'x'
          ? this.getStepPx('x', r1, c1)
          : this.getStepPx('y', r1, c1)) * 0.24;
        if (delta >= threshold) {
          this.selected = null;
          this.animateSwapAndCommit(r1, c1, target.r, target.c);
        } else {
          this.render();
        }
      } else {
        this.render();
      }
    };

    if (window.PointerEvent) {
      boardEl.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        e.preventDefault();
        try { boardEl.setPointerCapture(e.pointerId); } catch (_) {}
        startDrag(e.clientX, e.clientY, e.pointerId);
      });
      boardEl.addEventListener('pointermove', (e) => {
        if (!this.dragState) return;
        e.preventDefault();
        moveDrag(e.clientX, e.clientY, e.pointerId);
      });
      boardEl.addEventListener('pointerup', (e) => {
        e.preventDefault();
        endDrag(e.clientX, e.clientY, e.pointerId, false);
      });
      boardEl.addEventListener('pointercancel', (e) => {
        endDrag(e.clientX, e.clientY, e.pointerId, true);
      });
    }
  }

  animateSwapAndCommit(r1, c1, r2, c2) {
    if (this.busy) return;
    this.busy = true;

    const el1 = this.getCellEl(r1, c1);
    const el2 = this.getCellEl(r2, c2);
    if (el1 && el2) {
      const a = el1.getBoundingClientRect();
      const b = el2.getBoundingClientRect();
      const dx = (b.left + b.width / 2) - (a.left + a.width / 2);
      const dy = (b.top + b.height / 2) - (a.top + a.height / 2);
      el1.classList.add('swap-move');
      el2.classList.add('swap-move');
      // Force the starting transforms to be committed before animating.
      el1.style.transform = 'translate3d(0,0,0)';
      el2.style.transform = 'translate3d(0,0,0)';
      void el1.offsetWidth;
      requestAnimationFrame(() => {
        el1.style.transform = `translate3d(${dx}px,${dy}px,0)`;
        el2.style.transform = `translate3d(${-dx}px,${-dy}px,0)`;
      });
      setTimeout(() => this.trySwap(r1, c1, r2, c2), 155);
    } else {
      this.trySwap(r1, c1, r2, c2);
    }
  }

  clearDragVisuals() {
    const st = this.dragState;
    if (!st) return;
    if (st.dragGhost) st.dragGhost.remove();
    if (st.sourceEl) {
      st.sourceEl.classList.remove('dragging', 'drag-origin');
      st.sourceEl.style.transform = '';
      st.sourceEl.style.opacity = '';
      st.sourceEl.style.zIndex = '';
    }
    if (st.targetEl) {
      st.targetEl.classList.remove('drag-neighbor');
      st.targetEl.style.transform = '';
      st.targetEl.style.zIndex = '';
    }
  }

  updateWallet() {
    const el = document.getElementById('coin-count');
    if (el) el.textContent = this.coins.toLocaleString('en-US');
    localStorage.setItem('color_kingdom_coins', String(this.coins));
  }

  updateToolButtons() {
    document.querySelectorAll('.tool[data-tool]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tool === this.activeTool);
    });
    document.getElementById('hammer-count').textContent = this.tools.hammer;
    document.getElementById('bomb-count').textContent = this.tools.bomb;
  }

  onCellTap(r, c) {
    const cell = this.board.grid[r][c];
    if (cell && cell.kind === 'piece' && cell.booster && !this.selected) {
      this.spawnBoosterFX(r, c, cell.booster);
      const cleared = new Set();
      Boosters.trigger(this.board, r, c, cell.booster, cleared);
      this.resolveMove([...cleared].map(k => k.split(',').map(Number)), true);
      return;
    }

    if (!this.selected) {
      this.selected = { r, c };
      this.render();
      return;
    }
    if (this.selected.r === r && this.selected.c === c) {
      this.selected = null;
      this.render();
      return;
    }
    if (!this.board.areAdjacent(this.selected.r, this.selected.c, r, c)) {
      this.selected = { r, c };
      this.render();
      return;
    }
    const r1 = this.selected.r, c1 = this.selected.c;
    this.selected = null;
    this.animateSwapAndCommit(r1, c1, r, c);
  }

  trySwap(r1, c1, r2, c2) {
    const a = this.board.grid[r1][c1];
    const b = this.board.grid[r2][c2];
    if (!a || !b || a.kind !== 'piece' || b.kind !== 'piece') {
      this.busy = false;
      return;
    }

    // A glowing color orb activates when swapped with a normal piece:
    // every piece of the partner's color is cleared across the board.
    if (a.booster === 'disco' || b.booster === 'disco' || a.booster === 'color_orb' || b.booster === 'color_orb') {
      const orb = a.booster === 'disco' || a.booster === 'color_orb'
        ? { r: r1, c: c1, color: b.color }
        : { r: r2, c: c2, color: a.color };
      this.swapCells(r1, c1, r2, c2);
      const cleared = new Set();
      Boosters.trigger(this.board, orb.r, orb.c, 'disco', cleared, new Set(), orb.color);
      this.render();
      this.resolveMove([...cleared].map(k => k.split(',').map(Number)), true);
      return;
    }

    this.swapCells(r1, c1, r2, c2);

    const runs = this.board.findMatch3Runs();
    const clusters = this.board.findConnectedClusters(5);
    const squares = this.board.findSquareMatches();
    if (runs.length > 0 || clusters.length > 0 || squares.length > 0) {
      // Commit the visual swap before clearing so the matched pieces are
      // displayed in their actual destination cells, as in classic match-3 games.
      this.render();
      this.moves--;
      this.pulseAvatar();
      this.processMatches(runs, clusters, squares, { r: r2, c: c2 });
      return;
    }

    // Invalid swaps bounce back instead of snapping abruptly.
    this.swapCells(r1, c1, r2, c2);
    const el1 = this.getCellEl(r1, c1);
    const el2 = this.getCellEl(r2, c2);
    [el1, el2].forEach(el => {
      if (!el) return;
      el.style.transition = 'transform 135ms cubic-bezier(.2,.78,.25,1)';
      el.style.transform = 'translate3d(0,0,0) scale(1)';
    });
    setTimeout(() => {
      this.render();
      this.shakeCells([[r1, c1], [r2, c2]]);
      this.busy = false;
    }, 145);
  }

  processMatches(runs, clusters, squares, pivot) {
    this.busy = true;
    const cleared = new Set();
    const spawns = [];
    const usedAnchors = new Set();
    const squareAnchors = new Set();

    runs.forEach(run => run.cells.forEach(([r, c]) => cleared.add(`${r},${c}`)));

    clusters.forEach(cluster => {
      cluster.cells.forEach(([r, c]) => cleared.add(`${r},${c}`));
      const anchor = cluster.cells.find(([r, c]) => r === pivot.r && c === pivot.c) || cluster.cells[0];
      const key = `${anchor[0]},${anchor[1]}`;
      if (usedAnchors.has(key)) return;
      usedAnchors.add(key);
      if (cluster.cells.length >= 6) {
        const dir = Math.random() < 0.5 ? 'rocket_h' : 'rocket_v';
        spawns.push({ r: anchor[0], c: anchor[1], type: dir, color: cluster.color });
      } else if (cluster.cells.length === 5) {
        spawns.push({ r: anchor[0], c: anchor[1], type: 'barrel', color: cluster.color });
      }
    });

    squares.forEach(square => {
      square.cells.forEach(([r, c]) => cleared.add(`${r},${c}`));
      const anchor = square.cells.find(([r, c]) => r === pivot.r && c === pivot.c) || square.cells[0];
      const key = `${anchor[0]},${anchor[1]}`;
      if (!squareAnchors.has(key)) {
        squareAnchors.add(key);
        spawns.push({ r: anchor[0], c: anchor[1], type: 'disco', color: square.color });
      }
    });

    const coords = [...cleared].map(k => k.split(',').map(Number));
    const clearDuration = this.animateClear(coords);

    // Remove matched pieces as soon as the short clear animation finishes.
    setTimeout(() => {
      const fallDuration = this.applyClearAndGravity(coords, spawns);
      // Check the next cascade immediately after the slowest tile has landed.
      setTimeout(() => {
        const nextRuns = this.board.findMatch3Runs();
        const nextClusters = this.board.findConnectedClusters(5);
        const nextSquares = this.board.findSquareMatches();
        if (nextRuns.length || nextClusters.length || nextSquares.length) {
          const fallbackPivot =
            (nextSquares[0] && nextSquares[0].cells[0]) ||
            (nextClusters[0] && nextClusters[0].cells[0]) ||
            (nextRuns[0] && nextRuns[0].cells[0]) || pivot;
          this.processMatches(nextRuns, nextClusters, nextSquares, fallbackPivot);
        } else {
          this.busy = false;
          this.checkEnd();
        }
      }, fallDuration + 16);
    }, clearDuration);
  }

  shakeCells(coords) {
    coords.forEach(([r, c]) => {
      const el = this.getCellEl(r, c);
      if (el) {
        el.classList.add('invalid-shake');
        setTimeout(() => el.classList.remove('invalid-shake'), 300);
      }
    });
  }

  pulseAvatar() {
    const av = document.getElementById('avatar');
    av.classList.add('pop');
    setTimeout(() => av.classList.remove('pop'), 180);
  }

  swapCells(r1, c1, r2, c2) {
    const tmp = this.board.grid[r1][c1];
    this.board.grid[r1][c1] = this.board.grid[r2][c2];
    this.board.grid[r2][c2] = tmp;
  }

  animateClear(coords) {
    const duration = 132;
    coords.forEach(([r, c]) => {
      const el = this.getCellEl(r, c);
      if (!el) return;
      el.classList.add('pop-clear');
      if (typeof el.animate === 'function') {
        el.style.transition = 'none';
        el.animate([
          { transform: 'scale(1) rotate(0deg)', opacity: 1, filter: 'brightness(1)' },
          { transform: 'scale(.16) rotate(9deg)', opacity: 0, filter: 'brightness(2)' }
        ], {
          duration,
          easing: 'cubic-bezier(.2,.72,.25,1)',
          fill: 'forwards'
        });
      }
    });
    return duration;
  }

  resolveMove(cells, spendMove) {
    this.busy = true;
    const clearDuration = this.animateClear(cells);
    setTimeout(() => {
      const fallDuration = this.applyClearAndGravity(cells, []);
      if (spendMove) this.moves--;
      setTimeout(() => {
        this.busy = false;
        this.checkEnd();
      }, fallDuration + 16);
    }, clearDuration);
  }

  capturePiecePositions() {
    const positions = new Map();
    const boardRect = document.getElementById('board').getBoundingClientRect();
    for (let r = 0; r < this.board.rows; r++) {
      for (let c = 0; c < this.board.cols; c++) {
        const piece = this.board.grid[r][c];
        if (!piece || piece.kind !== 'piece') continue;
        const el = this.getCellEl(r, c);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        positions.set(piece, { x: rect.left - boardRect.left, y: rect.top - boardRect.top });
      }
    }
    return positions;
  }

  animateBoardFall(previousPositions) {
    const boardEl = document.getElementById('board');
    const boardRect = boardEl.getBoundingClientRect();
    const sample = boardEl.querySelector('.cell:not(.empty)');
    const step = sample ? sample.getBoundingClientRect().height + 5 : 48;
    let maxDuration = 0;

    for (let r = 0; r < this.board.rows; r++) {
      for (let c = 0; c < this.board.cols; c++) {
        const piece = this.board.grid[r][c];
        if (!piece || piece.kind !== 'piece') continue;
        const el = this.getCellEl(r, c);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const nowX = rect.left - boardRect.left;
        const nowY = rect.top - boardRect.top;
        const before = previousPositions.get(piece);
        let dx = 0, dy = 0;
        if (before) {
          dx = before.x - nowX;
          dy = before.y - nowY;
        } else {
          // New pieces (including a newly-created bonus) enter from above.
          // Do not rely on piece.dropped: render() consumes that flag.
          dy = -(r + 1) * step;
        }
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;

        const rowsTravelled = Math.max(1, Math.round(Math.abs(dy) / step));
        // Fast, controlled gravity: short one-row drops, proportionally longer
        // long falls, with no per-column delay and no visible bounce.
        const duration = Math.max(98, Math.min(188, 76 + rowsTravelled * 22));
        const delay = 0;
        maxDuration = Math.max(maxDuration, duration);
        el.classList.remove('drop-in');
        el.style.zIndex = '20';

        if (typeof el.animate === 'function') {
          const animation = el.animate([
            { transform: `translate3d(${dx}px, ${dy}px, 0) scale(.985)` },
            { transform: 'translate3d(0,0,0) scale(1)' }
          ], {
            duration,
            delay,
            easing: 'cubic-bezier(.16,.78,.24,1)',
            fill: 'both'
          });
          animation.onfinish = () => {
            animation.cancel();
            el.style.zIndex = '';
            el.style.transform = '';
          };
        } else {
          el.style.transition = 'none';
          el.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(.965)`;
          void el.offsetWidth;
          requestAnimationFrame(() => {
            el.style.transition = `transform ${duration}ms cubic-bezier(.16,.78,.24,1)`;
            el.style.transform = 'translate3d(0,0,0) scale(1)';
          });
          setTimeout(() => {
            el.style.transition = '';
            el.style.transform = '';
            el.style.zIndex = '';
          }, duration + delay + 40);
        }
      }
    }
    return maxDuration;
  }

  applyClearAndGravity(cells, spawns) {
    const previousPositions = this.capturePiecePositions();
    const clearedPieces = cells.filter(([r, c]) => this.board.grid[r][c] && this.board.grid[r][c].kind === 'piece').length;
    this.score += clearedPieces * 25;
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      localStorage.setItem('color_kingdom_best', String(this.bestScore));
    }

    cells.forEach(([r, c]) => {
      const cell = this.board.grid[r][c];
      if (!cell) return;
      if (cell.kind === 'piece') {
        if (cell.grass) {
          this.collected.grass = (this.collected.grass || 0) + 1;
          cell.grass = false;
        }
        this.board.grid[r][c] = { kind: 'cleared' };
      }
    });

    if (this.level.isBoss) this.bossDamage = Math.min(this.level.targets.boss, this.bossDamage + clearedPieces);

    spawns.forEach(sp => {
      if (this.board.inBounds(sp.r, sp.c)) {
        this.board.grid[sp.r][sp.c] = {
          kind: 'piece',
          color: sp.color ?? Math.floor(Math.random() * 4),
          booster: sp.type,
          grass: false,
          dropped: true
        };
      }
    });

    this.board.applyGravity();
    this.render();
    return this.animateBoardFall(previousPositions);
  }

  showModal(win) {
    const modal = document.getElementById('modal');
    const icon = document.getElementById('modal-icon');
    const title = document.getElementById('modal-title');
    const stars = document.getElementById('modal-stars');
    const sub = document.getElementById('modal-subtitle');
    const reward = document.getElementById('modal-reward');
    const btn = document.getElementById('modal-action');
    if (win && this.previewMode) {
      const next = Math.min(this.levelIndex + 1, LEVELS.length - 1);
      icon.textContent = this.level.isBoss ? '🐉' : '🔎';
      title.textContent = 'اكتملت معاينة المرحلة';
      stars.textContent = '✨ معاينة';
      sub.textContent = `المرحلة ${this.level.id} — ${this.level.world}`;
      reward.textContent = 'وضع المعاينة — لا تُحتسب مكافآت أو نقاط';
      btn.textContent = this.levelIndex >= LEVELS.length - 1 ? 'العودة إلى المراحل' : 'معاينة المرحلة التالية';
      btn.onclick = () => {
        if (this.levelIndex >= LEVELS.length - 1) this.openPanel('levels');
        else this.startLevel(next, true);
      };
    } else if (win) {
      const next = Math.min(this.levelIndex + 1, LEVELS.length - 1);
      this.maxUnlocked = Math.max(this.maxUnlocked, Math.min(LEVELS.length, this.levelIndex + 2));
      localStorage.setItem('color_kingdom_unlocked', String(this.maxUnlocked));
      this.saveProgress(next);
      const earned = 120 + Math.max(0, this.moves) * 12 + Math.floor(this.score / 250);
      const starsEarned = this.moves >= 10 ? 3 : (this.moves >= 4 ? 2 : 1);
      this.trophyPoints += 40 + starsEarned * 20 + Math.floor(this.score / 100);
      this.xp += 80 + starsEarned * 15;
      this.eventProgress += 1;
      localStorage.setItem('color_kingdom_trophies', String(this.trophyPoints));
      localStorage.setItem('color_kingdom_xp', String(this.xp));
      localStorage.setItem('color_kingdom_event', String(this.eventProgress));
      this.coins += earned; this.updateWallet();
      icon.textContent = this.level.isBoss ? '🐉' : '👑';
      title.textContent = this.level.isBoss ? 'انتصار أسطوري!' : 'أحسنت!';
      stars.textContent = this.moves >= 10 ? '⭐⭐⭐' : (this.moves >= 4 ? '⭐⭐' : '⭐');
      sub.textContent = `المرحلة ${this.level.id} — النتيجة: ${this.score}`;
      reward.textContent = `+${earned} 🪙`;
      btn.textContent = this.levelIndex >= LEVELS.length - 1 ? 'إعادة المغامرة' : 'المرحلة التالية';
      btn.onclick = () => this.startLevel(this.levelIndex >= LEVELS.length - 1 ? 0 : next);
    } else {
      icon.textContent = '💔'; title.textContent = 'انتهت الحركات'; stars.textContent = '☆☆☆';
      sub.textContent = `حاول مجدداً في المرحلة ${this.level.id}`;
      reward.textContent = `أفضل نتيجة: ${this.bestScore}`;
      btn.textContent = 'إعادة المحاولة'; btn.onclick = () => this.startLevel(this.levelIndex, this.previewMode);
    }
    modal.classList.remove('hidden');
  }

  checkEnd() {
    const done = Object.entries(this.level.targets).every(([k, v]) => k === 'boss' ? this.bossDamage >= v : (this.collected[k] || 0) >= v);
    if (done) {
      setTimeout(() => this.showModal(true), 150);
    } else if (this.moves <= 0) {
      setTimeout(() => this.showModal(false), 150);
    }
  }

  openPanel(type) {
    const host = document.getElementById('panel-content');
    const panel = document.getElementById('panel-modal');
    if (type === 'kingdom') {
      const worlds = WORLD_DEFS.map(w => {
        const unlocked = this.maxUnlocked >= w.start;
        const completed = Math.max(0, Math.min(w.end, this.maxUnlocked - 1) - w.start + 1);
        return `<article class="world-card ${unlocked ? '' : 'locked'}"><div class="world-icon">${w.icon}</div><b>${w.name}</b><small>المراحل ${w.start}–${w.end} • ${completed}/20</small><div class="progress-line"><i style="width:${Math.max(0,completed/20*100)}%"></i></div><button ${unlocked ? `data-level="${Math.max(w.start-1, Math.min(w.end-1, this.maxUnlocked-1))}"` : 'disabled'}>${unlocked ? 'تابع اللعب' : '🔒 مغلق'}</button></article>`;
      }).join('');
      host.innerHTML = `<h2 class="panel-title">🏰 خريطة المملكة</h2><p class="panel-sub">حرّر العوالم وافتح الطريق إلى قلعة الساحر.</p><div class="world-grid">${worlds}</div><div class="notice">أعلى مرحلة مفتوحة: ${this.maxUnlocked} من 100. كل انتصار يفتح المرحلة التالية.</div>`;
      host.querySelectorAll('[data-level]').forEach(b => b.addEventListener('click', () => { this.closePanel(); this.startLevel(Number(b.dataset.level)); }));
    } else if (type === 'levels') {
      const groups = WORLD_DEFS.map(w => {
        const buttons = LEVELS.filter(level => level.id >= w.start && level.id <= w.end).map(level => {
          const isBoss = !!level.isBoss;
          const cleared = level.id < this.maxUnlocked;
          return `<button class="level-pick ${isBoss ? 'boss-level' : ''} ${cleared ? 'cleared-level' : ''}" data-preview-level="${level.id - 1}" title="${level.world}${isBoss ? ' — مواجهة زعيم' : ''}">${level.id}${isBoss ? ' 👑' : ''}</button>`;
        }).join('');
        return `<section class="level-world-group"><h3>${w.icon} ${w.name}<small>${w.start}–${w.end}</small></h3><div class="level-pick-grid">${buttons}</div></section>`;
      }).join('');
      host.innerHTML = `<h2 class="panel-title">🗺️ استعراض جميع المستويات</h2>
        <p class="panel-sub">اختر أي مستوى من المستويات الـ100 لمشاهدة تصميمه وعالمه، حتى لو لم تفتحه بعد.</p>
        <div class="level-legend"><span>🟢 مستوى مفتوح/مكتمل</span><span>🔒 مستوى لم يُفتح بعد — متاح للمعاينة</span><span>👑 مواجهة زعيم</span></div>
        ${groups}
        <div class="notice">المعاينة لا تغيّر تقدمك ولا تمنح ذهباً أو كؤوساً أو خبرة. أكمل اللعب من زر «المملكة» لمتابعة مسارك الطبيعي.</div>`;
      host.querySelectorAll('[data-preview-level]').forEach(b => b.addEventListener('click', () => {
        this.closePanel();
        this.startLevel(Number(b.dataset.previewLevel), true);
      }));
    } else if (type === 'tournament') {
      const tier = this.trophyPoints >= 5000 ? '👑 الماسي' : this.trophyPoints >= 2500 ? '💎 البلاتيني' : this.trophyPoints >= 1000 ? '🥇 الذهبي' : this.trophyPoints >= 300 ? '🥈 الفضي' : '🥉 البرونزي';
      const rows = [['🏆','نقاط الكؤوس',this.trophyPoints.toLocaleString('en-US')],['⭐','أفضل نتيجة',this.bestScore.toLocaleString('en-US')],['⚔️','نتيجة المرحلة الحالية',this.score.toLocaleString('en-US')]];
      host.innerHTML = `<h2 class="panel-title">🏆 دوري COLOR KINGDOM</h2><p class="panel-sub">ارفع نقاط الكؤوس بإنهاء المراحل وتحقيق نتائج أعلى.</p>
        <div class="league-banner"><strong>${tier}</strong><span>رتبتك الحالية</span></div>
        ${rows.map(r=>`<div class="leader-row"><span>${r[0]} ${r[1]}</span><b>${r[2]}</b></div>`).join('')}
        <div class="notice"><b>ملاحظة مهمة:</b> هذا دوري محلي تجريبي على جهازك، وليس ترتيباً عالمياً مباشراً. لا توجد حسابات لاعبين أو خادم أو تحقق ضد الغش في هذه الحزمة.</div>`;
    } else if (type === 'creatures') {
      const petXp = this.xp;
      const nextPet = this.petLevel * 250;
      host.innerHTML = `<h2 class="panel-title">🐉 رفقاء المملكة</h2>
        <p class="panel-sub">اجمع الخبرة من المراحل وطوّر رفيقك السحري.</p>
        <div class="pet-showcase"><div class="pet-emoji">🐲</div><b>تنين البلورات</b><span>المستوى ${this.petLevel}</span></div>
        <div class="progress-line"><i style="width:${Math.min(100,(petXp % nextPet)/nextPet*100)}%"></i></div>
        <p class="panel-sub">${petXp % nextPet} / ${nextPet} خبرة للمستوى التالي</p>
        <button class="panel-action" id="upgrade-pet" ${petXp >= nextPet ? '' : 'disabled'}>تطوير الرفيق (${nextPet} XP)</button>
        <div class="notice">قدرات الرفيق هنا تجميلية/تقدم محلي في V19. لم نفعّل تأثيرات تمنح أفضلية في البطولات.</div>`;
      const upgrade = host.querySelector('#upgrade-pet');
      if (upgrade) upgrade.addEventListener('click', () => {
        if (this.xp < nextPet) return;
        this.xp -= nextPet; this.petLevel++;
        localStorage.setItem('color_kingdom_xp', String(this.xp));
        localStorage.setItem('color_kingdom_pet_level', String(this.petLevel));
        this.openPanel('creatures');
      });
    } else if (type === 'events') {
      const progress = this.eventProgress % 5;
      host.innerHTML = `<h2 class="panel-title">✨ حدث بوابة البلورات</h2>
        <p class="panel-sub">أكمل خمس مراحل لفتح صندوق الحدث.</p>
        <div class="event-portal">🌀💎</div>
        <div class="progress-line"><i style="width:${progress/5*100}%"></i></div>
        <div class="leader-row"><span>تقدم الحدث</span><b>${progress} / 5 مراحل</b></div>
        <button class="panel-action" id="claim-event" ${progress !== 0 || this.eventProgress < 5 ? 'disabled' : ''}>استلام صندوق البلورات</button>
        <div class="notice">الحدث يعمل محلياً في هذه النسخة: كل خمس مراحل مكتملة تمنح 300 قطعة ذهبية.</div>`;
      const claimEvent = host.querySelector('#claim-event');
      if (claimEvent) claimEvent.addEventListener('click', () => {
        if (this.eventProgress < 5 || this.eventProgress % 5 !== 0) return;
        this.eventProgress -= 5; this.coins += 300; this.updateWallet();
        localStorage.setItem('color_kingdom_event', String(this.eventProgress));
        this.openPanel('events');
      });
    } else if (type === 'rewards') {
      const today = new Date().toISOString().slice(0,10), claimed = this.dailyClaimed === today;
      host.innerHTML = `<h2 class="panel-title">🎁 مكافآت المملكة</h2><p class="panel-sub">هدايا يومية تساعدك على مواصلة المغامرة.</p><div class="reward-grid"><div class="reward-card">هدية اليوم<strong>🪙 +150</strong><button id="claim-daily" ${claimed?'disabled':''}>${claimed?'تم الاستلام':'استلام الهدية'}</button></div><div class="reward-card">رصيدك الحالي<strong>🪙 ${this.coins}</strong><small>عملات افتراضية داخل اللعبة</small></div><div class="reward-card">أدوات المساعدة<strong>🔨 ${this.tools.hammer}</strong><small>💣 ${this.tools.bomb} قنابل</small></div><div class="reward-card">إنجازك<strong>⭐ ${this.maxUnlocked-1}/100</strong><small>مراحل مفتوحة</small></div></div><div class="notice">الإعلانات الاختيارية ومكافآتها ستحتاج إلى ربط Google AdMob في نسخة Android. لا يتم تشغيل إعلان حقيقي في هذه النسخة التجريبية.</div>`;
      const claim = host.querySelector('#claim-daily');
      if (claim && !claimed) claim.addEventListener('click', () => { this.dailyClaimed = today; localStorage.setItem('color_kingdom_daily', today); this.coins += 150; this.updateWallet(); this.openPanel('rewards'); });
    }
    panel.classList.remove('hidden');
  }

  closePanel() { document.getElementById('panel-modal').classList.add('hidden'); }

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
        if (this.selected && this.selected.r === r && this.selected.c === c) {
          div.classList.add('selected');
        }
        if (!cell || cell.kind === 'empty') {
          div.classList.add('empty');
        } else {
          if (cell.dropped) {
            div.classList.add('drop-in');
            cell.dropped = false;
          }
          if (cell.grass) div.classList.add('grass');
          if (cell.booster && SVG_ICONS[cell.booster]) {
            div.classList.add(cell.booster);
            div.innerHTML = SVG_ICONS[cell.booster];
          } else {
            div.classList.add(`c${cell.color}`);
          }
        }
        boardEl.appendChild(div);
      }
    }

    document.getElementById('moves').textContent = this.moves;
    document.getElementById('score').textContent = this.score;
    document.getElementById('best-score').textContent = this.bestScore;
    document.getElementById('world-name').textContent = `${this.level.worldIcon || '🏰'} ${this.level.world || ''}`;
    const sceneTitle = document.querySelector('.board-frame-top b');
    if (sceneTitle) sceneTitle.textContent = this.level.world || 'مملكة الألوان';
    document.body.dataset.world = this.level.theme || 'village';
    document.getElementById('level-badge').textContent = `المرحلة ${this.level.id}`;
    const boardWrap = document.querySelector('.board-wrap');
    if (boardWrap) {
      boardWrap.classList.remove('world-village', 'world-forest', 'world-ice', 'world-volcano', 'world-wizard');
      boardWrap.classList.add(`world-${this.level.theme || 'village'}`);
    }
    const bossStrip = document.getElementById('boss-strip');
    bossStrip.classList.toggle('hidden', !this.level.isBoss);
    if (this.level.isBoss) {
      const total = this.level.targets.boss, left = Math.max(0, total - this.bossDamage);
      document.getElementById('boss-name').textContent = this.level.bossName || 'حارس العالم';
      document.getElementById('boss-left').textContent = left;
      document.getElementById('boss-health').style.width = `${(left / total) * 100}%`;
      document.getElementById('boss-icon').textContent = this.level.theme === 'ice' ? '🐲' : this.level.theme === 'volcano' ? '🔥' : '🐉';
    }
    this.updateToolButtons();
    const targetsEl = document.getElementById('targets');
    targetsEl.innerHTML = Object.entries(this.level.targets)
      .map(([k, need]) => {
        const cur = k === 'boss' ? this.bossDamage : (this.collected[k] || 0);
        const cls = cur >= need ? 'target-pill done' : 'target-pill';
        return `<span class="${cls}">${TARGET_LABELS[k] || k}: ${cur}/${need}</span>`;
      })
      .join('');
  }
}

window.addEventListener('DOMContentLoaded', () => new Game());
