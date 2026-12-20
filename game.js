const TARGET_LABELS = { grass: 'عشب', safe: 'خزائن' };

class Game {
  constructor() {
    this.levelIndex = this.loadProgress();
    this.tools = { hammer: 3, bomb: 2 };
    this.activeTool = null;
    this.selected = null;
    this.dragState = null;
    this.busy = false;
    this.bindUI();
    this.bindBoardInput();
    this.startLevel(this.levelIndex);
  }

  loadProgress() {
    const saved = parseInt(localStorage.getItem('royal_blast_level') || '0', 10);
    return isNaN(saved) || saved < 0 || saved >= LEVELS.length ? 0 : saved;
  }

  saveProgress(idx) {
    localStorage.setItem('royal_blast_level', String(idx));
  }

  startLevel(idx) {
    this.levelIndex = idx % LEVELS.length;
    this.level = LEVELS[this.levelIndex];
    this.board = new Board(this.level);
    this.moves = this.level.moves;
    this.collected = {};
    this.activeTool = null;
    this.selected = null;
    this.dragState = null;
    this.busy = false;
    this.render();
  }

  bindUI() {
    document.querySelectorAll('.tool[data-tool]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (this.busy) return;
        const tool = btn.dataset.tool;
        if (tool === 'reset') return this.startLevel(this.levelIndex);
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

  getStepPx() {
    const sample = document.querySelector('.cell:not(.empty)');
    if (!sample) return 48;
    const rect = sample.getBoundingClientRect();
    return rect.width + 4;
  }

  bindBoardInput() {
    const boardEl = document.getElementById('board');

    const getCellFromPoint = (clientX, clientY) => {
      const el = document.elementFromPoint(clientX, clientY);
      const cellEl = el ? el.closest('.cell') : null;
      if (!cellEl || cellEl.dataset.r === undefined) return null;
      return { r: Number(cellEl.dataset.r), c: Number(cellEl.dataset.c) };
    };

    const startDrag = (clientX, clientY) => {
      if (this.busy || this.moves <= 0) return;
      const pos = getCellFromPoint(clientX, clientY);
      if (!pos) return;
      const cell = this.board.grid[pos.r][pos.c];
      if (!cell || cell.kind === 'empty') return;

      if (this.activeTool === 'hammer') {
        this.tools.hammer--;
        this.activeTool = null;
        this.updateToolButtons();
        this.resolveMove([[pos.r, pos.c]], false);
        return;
      }

      if (this.activeTool === 'bomb') {
        this.tools.bomb--;
        this.activeTool = null;
        this.updateToolButtons();
        const cleared = new Set();
        Boosters.trigger(this.board, pos.r, pos.c, 'tnt', cleared);
        this.resolveMove([...cleared].map(k => k.split(',').map(Number)), false);
        return;
      }

      const step = this.getStepPx();
      const sourceEl = this.getCellEl(pos.r, pos.c);
      if (sourceEl) sourceEl.classList.add('dragging');

      this.dragState = {
        r: pos.r,
        c: pos.c,
        startX: clientX,
        startY: clientY,
        step,
        axis: null,
        dir: 0,
        target: null,
        sourceEl,
        targetEl: null,
        committed: false
      };
    };

    const moveDrag = (clientX, clientY) => {
      const st = this.dragState;
      if (!st || st.committed || this.busy) return;

      const dx = clientX - st.startX;
      const dy = clientY - st.startY;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);

      if (!st.axis && (absX > 6 || absY > 6)) {
        st.axis = absX >= absY ? 'x' : 'y';
      }

      let offset = 0;
      let nr = st.r;
      let nc = st.c;

      if (st.axis === 'x') {
        const sign = dx >= 0 ? 1 : -1;
        nc = st.c + sign;
        if (!this.board.inBounds(nr, nc) || this.board.grid[nr][nc].kind === 'empty') {
          offset = Math.max(-st.step * 0.25, Math.min(st.step * 0.25, dx));
        } else {
          offset = Math.max(-st.step, Math.min(st.step, dx));
          st.dir = sign;
          st.target = { r: nr, c: nc };
        }
      } else if (st.axis === 'y') {
        const sign = dy >= 0 ? 1 : -1;
        nr = st.r + sign;
        if (!this.board.inBounds(nr, nc) || this.board.grid[nr][nc].kind === 'empty') {
          offset = Math.max(-st.step * 0.25, Math.min(st.step * 0.25, dy));
        } else {
          offset = Math.max(-st.step, Math.min(st.step, dy));
          st.dir = sign;
          st.target = { r: nr, c: nc };
        }
      }

      if (st.sourceEl) {
        if (st.axis === 'x') st.sourceEl.style.transform = `translate3d(${offset}px, 0, 0) scale(1.06)`;
        if (st.axis === 'y') st.sourceEl.style.transform = `translate3d(0, ${offset}px, 0) scale(1.06)`;
      }

      if (st.targetEl && (!st.target || st.targetEl !== this.getCellEl(st.target.r, st.target.c))) {
        st.targetEl.style.transform = '';
        st.targetEl.classList.remove('drag-neighbor');
        st.targetEl = null;
      }

      if (st.target) {
        const tEl = this.getCellEl(st.target.r, st.target.c);
        if (tEl) {
          tEl.classList.add('drag-neighbor');
          if (st.axis === 'x') tEl.style.transform = `translate3d(${-offset}px, 0, 0)`;
          if (st.axis === 'y') tEl.style.transform = `translate3d(0, ${-offset}px, 0)`;
          st.targetEl = tEl;
        }
      }

      // Commit swap once dragged past 55% of a cell
      if (st.target && Math.abs(offset) >= st.step * 0.55) {
        st.committed = true;
        const { r: r1, c: c1, target } = st;
        this.clearDragVisuals();
        this.dragState = null;
        this.selected = null;
        this.trySwap(r1, c1, target.r, target.c);
      }
    };

    const endDrag = (clientX, clientY) => {
      const st = this.dragState;
      if (!st) return;

      const movedDist = Math.hypot(clientX - st.startX, clientY - st.startY);
      const target = st.target;
      const r1 = st.r, c1 = st.c;

      this.clearDragVisuals();
      this.dragState = null;

      if (st.committed) return;

      if (movedDist < 10) {
        this.onCellTap(r1, c1);
      } else if (target) {
        this.selected = null;
        this.trySwap(r1, c1, target.r, target.c);
      }
    };

    boardEl.addEventListener('touchstart', (e) => {
      if (!e.touches.length) return;
      e.preventDefault();
      startDrag(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: false });

    boardEl.addEventListener('touchmove', (e) => {
      if (!e.touches.length) return;
      e.preventDefault();
      moveDrag(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: false });

    boardEl.addEventListener('touchend', (e) => {
      if (!e.changedTouches.length) return;
      e.preventDefault();
      endDrag(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
    }, { passive: false });

    boardEl.addEventListener('mousedown', (e) => startDrag(e.clientX, e.clientY));
    window.addEventListener('mousemove', (e) => moveDrag(e.clientX, e.clientY));
    window.addEventListener('mouseup', (e) => endDrag(e.clientX, e.clientY));
  }

  clearDragVisuals() {
    const st = this.dragState;
    if (!st) return;
    if (st.sourceEl) {
      st.sourceEl.classList.remove('dragging');
      st.sourceEl.style.transform = '';
    }
    if (st.targetEl) {
      st.targetEl.classList.remove('drag-neighbor');
      st.targetEl.style.transform = '';
    }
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
    this.trySwap(r1, c1, r, c);
  }

  trySwap(r1, c1, r2, c2) {
    const a = this.board.grid[r1][c1];
    const b = this.board.grid[r2][c2];
    if (!a || !b || a.kind !== 'piece' || b.kind !== 'piece') return;

    this.swapCells(r1, c1, r2, c2);

    const combo = this.detectBoosterCombo(a, b, r2, c2);
    if (combo) {
      this.moves--;
      this.pulseAvatar();
      const cleared = new Set();
      Boosters.trigger(this.board, combo.r, combo.c, combo.mode, cleared, new Set(), combo.targetColor);
      this.resolveMove([...cleared].map(k => k.split(',').map(Number)), false);
      return;
    }

    const runs = this.board.findMatch3Runs();
    if (runs.length === 0) {
      this.swapCells(r1, c1, r2, c2);
      this.render();
      this.shakeCells([[r1, c1], [r2, c2]]);
      return;
    }

    this.moves--;
    this.pulseAvatar();
    this.processRuns(runs, { r: r2, c: c2 });
  }

  detectBoosterCombo(a, b, r, c) {
    const ba = a.booster;
    const bb = b.booster;
    if (!ba && !bb) return null;

    if (ba === 'disco' && bb === 'disco') return { r, c, mode: 'combo_disco_all', targetColor: null };
    if (ba === 'disco') return { r, c, mode: 'disco', targetColor: b.color };
    if (bb === 'disco') return { r, c, mode: 'disco', targetColor: a.color };

    const isRocketA = ba === 'rocket_h' || ba === 'rocket_v';
    const isRocketB = bb === 'rocket_h' || bb === 'rocket_v';
    if (isRocketA && isRocketB) return { r, c, mode: 'combo_cross', targetColor: null };
    if ((ba === 'tnt' && isRocketB) || (bb === 'tnt' && isRocketA)) return { r, c, mode: 'combo_tnt_rocket', targetColor: null };
    if (ba === 'tnt' && bb === 'tnt') return { r, c, mode: 'combo_mega_tnt', targetColor: null };

    return null;
  }

  shakeCells(coords) {
    coords.forEach(([r, c]) => {
      const el = this.getCellEl(r, c);
      if (el) {
        el.classList.add('invalid-shake');
        setTimeout(() => el.classList.remove('invalid-shake'), 260);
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

  processRuns(runs, pivot) {
    this.busy = true;
    const cleared = new Set();
    const spawns = [];

    runs.forEach(run => {
      run.cells.forEach(([r, c]) => cleared.add(`${r},${c}`));
      const len = run.cells.length;
      const anchor = run.cells.find(([r, c]) => r === pivot.r && c === pivot.c) || run.cells[Math.floor(len / 2)];
      if (len >= 5) {
        spawns.push({ r: anchor[0], c: anchor[1], type: 'disco', color: run.color });
      } else if (len === 4) {
        const type = run.dir === 'h' ? 'rocket_v' : 'rocket_h';
        spawns.push({ r: anchor[0], c: anchor[1], type, color: run.color });
      }
    });

    if (runs.length >= 2 && spawns.length === 0) {
      spawns.push({ r: pivot.r, c: pivot.c, type: 'tnt', color: runs[0].color });
    }

    const coords = [...cleared].map(k => k.split(',').map(Number));
    this.animateClear(coords);

    setTimeout(() => {
      this.applyClearAndGravity(coords, spawns);
      const nextRuns = this.board.findMatch3Runs();
      if (nextRuns.length > 0) {
        this.processRuns(nextRuns, nextRuns[0].cells[0]);
      } else {
        this.busy = false;
        this.render();
        this.checkEnd();
      }
    }, 150);
  }

  animateClear(coords) {
    coords.forEach(([r, c]) => {
      const el = this.getCellEl(r, c);
      if (el) el.classList.add('pop-clear');
    });
  }

  resolveMove(cells, spendMove) {
    this.animateClear(cells);
    setTimeout(() => {
      this.applyClearAndGravity(cells, []);
      if (spendMove) this.moves--;
      this.render();
      this.checkEnd();
    }, 120);
  }

  applyClearAndGravity(cells, spawns) {
    cells.forEach(([r, c]) => {
      const cell = this.board.grid[r][c];
      if (!cell) return;
      if (cell.kind === 'piece') {
        if (cell.grass) {
          this.collected.grass = (this.collected.grass || 0) + 1;
          cell.grass = false;
        }
        this.board.grid[r][c] = { kind: 'cleared' };
      } else if (cell.kind === 'obstacle' && cell.type === 'safe') {
        cell.hp -= 1;
        if (cell.hp <= 0) {
          this.board.grid[r][c] = { kind: 'cleared' };
          this.collected.safe = (this.collected.safe || 0) + 1;
        }
      }
    });

    this.board.damageAdjacentObstacles(cells, this.collected);

    spawns.forEach(sp => {
      if (this.board.inBounds(sp.r, sp.c)) {
        this.board.grid[sp.r][sp.c] = {
          kind: 'piece',
          color: sp.color ?? Math.floor(Math.random() * 4),
          booster: sp.type,
          grass: false
        };
      }
    });

    this.board.applyGravity();
    this.render();
  }

  checkEnd() {
    const done = Object.entries(this.level.targets).every(
      ([k, v]) => (this.collected[k] || 0) >= v
    );
    if (done) {
      const next = (this.levelIndex + 1) % LEVELS.length;
      this.saveProgress(next);
      setTimeout(() => {
        alert(`🎉 مبروك! أنهيت المرحلة ${this.level.id}`);
        this.startLevel(next);
      }, 120);
    } else if (this.moves <= 0) {
      setTimeout(() => {
        alert('انتهت الحركات! حاول مجدداً');
        this.startLevel(this.levelIndex);
      }, 120);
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
        if (this.selected && this.selected.r === r && this.selected.c === c) {
          div.classList.add('selected');
        }
        if (!cell || cell.kind === 'empty') {
          div.classList.add('empty');
        } else if (cell.kind === 'obstacle') {
          div.classList.add('safe');
          div.textContent = `🔒${cell.hp}`;
        } else {
          if (cell.grass) div.classList.add('grass');
          if (cell.booster === 'tnt') {
            div.classList.add('tnt');
            div.textContent = '💣';
          } else if (cell.booster === 'rocket_h') {
            div.classList.add('rocket_h');
            div.textContent = '➡️';
          } else if (cell.booster === 'rocket_v') {
            div.classList.add('rocket_v');
            div.textContent = '⬇️';
          } else if (cell.booster === 'disco') {
            div.classList.add('disco');
            div.textContent = '🪩';
          } else {
            // Solid colored square with no inner circle emoji
            div.classList.add(`c${cell.color}`);
          }
        }
        boardEl.appendChild(div);
      }
    }

    document.getElementById('moves').textContent = this.moves;
    document.getElementById('level-badge').textContent = `المرحلة ${this.level.id}`;
    this.updateToolButtons();
    const targetsEl = document.getElementById('targets');
    targetsEl.innerHTML = Object.entries(this.level.targets)
      .map(([k, need]) => {
        const cur = this.collected[k] || 0;
        const cls = cur >= need ? 'target-pill done' : 'target-pill';
        return `<span class="${cls}">${TARGET_LABELS[k] || k}: ${cur}/${need}</span>`;
      })
      .join('');
  }
}

window.addEventListener('DOMContentLoaded', () => new Game());
