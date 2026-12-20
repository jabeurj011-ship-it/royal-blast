const TARGET_LABELS = { grass: 'عشب', safe: 'خزائن' };

class Game {
  constructor() {
    this.levelIndex = this.loadProgress();
    this.tools = { hammer: 3, bomb: 2 };
    this.activeTool = null;
    this.selected = null;
    this.dragStart = null;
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
    this.dragStart = null;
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

  bindBoardInput() {
    const boardEl = document.getElementById('board');

    const getCellFromPoint = (clientX, clientY) => {
      const el = document.elementFromPoint(clientX, clientY);
      const cellEl = el ? el.closest('.cell') : null;
      if (!cellEl || cellEl.dataset.r === undefined) return null;
      return { r: Number(cellEl.dataset.r), c: Number(cellEl.dataset.c) };
    };

    const startDrag = (clientX, clientY) => {
      const pos = getCellFromPoint(clientX, clientY);
      if (!pos) return;
      this.onCellStart(pos.r, pos.c, clientX, clientY);
    };

    const moveDrag = (clientX, clientY) => {
      if (!this.dragStart || this.dragStart.swiped || this.busy) return;
      const dx = clientX - this.dragStart.x;
      const dy = clientY - this.dragStart.y;
      const threshold = 18;
      if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) return;

      let nr = this.dragStart.r;
      let nc = this.dragStart.c;
      if (Math.abs(dx) >= Math.abs(dy)) {
        nc += dx > 0 ? 1 : -1;
      } else {
        nr += dy > 0 ? 1 : -1;
      }

      const start = this.dragStart;
      this.dragStart = null;
      this.selected = null;
      if (this.board.inBounds(nr, nc)) {
        this.trySwap(start.r, start.c, nr, nc);
      }
    };

    const endDrag = (clientX, clientY) => {
      if (!this.dragStart) return;
      const start = this.dragStart;
      this.dragStart = null;
      const pos = getCellFromPoint(clientX, clientY);
      if (pos && pos.r === start.r && pos.c === start.c) {
        this.onCellTap(pos.r, pos.c);
      }
    };

    // Touch events (most reliable on Android Chrome)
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

    // Mouse fallback for desktop testing
    boardEl.addEventListener('mousedown', (e) => startDrag(e.clientX, e.clientY));
    window.addEventListener('mousemove', (e) => moveDrag(e.clientX, e.clientY));
    window.addEventListener('mouseup', (e) => endDrag(e.clientX, e.clientY));
  }

  updateToolButtons() {
    document.querySelectorAll('.tool[data-tool]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tool === this.activeTool);
    });
    document.getElementById('hammer-count').textContent = this.tools.hammer;
    document.getElementById('bomb-count').textContent = this.tools.bomb;
  }

  onCellStart(r, c, x, y) {
    if (this.busy || this.moves <= 0) return;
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
      const cleared = new Set();
      Boosters.trigger(this.board, r, c, 'tnt', cleared);
      this.resolveMove([...cleared].map(k => k.split(',').map(Number)), false);
      return;
    }

    if (cell.kind === 'piece' && cell.booster) {
      const adj = this.board.findAdjacentBooster(r, c);
      const cleared = new Set([`${r},${c}`]);
      if (adj) {
        cleared.add(`${adj.r},${adj.c}`);
        Boosters.trigger(this.board, r, c, 'combo_tnt_rocket', cleared);
      } else {
        Boosters.trigger(this.board, r, c, cell.booster, cleared);
      }
      this.selected = null;
      this.resolveMove([...cleared].map(k => k.split(',').map(Number)), true);
      return;
    }

    this.dragStart = { r, c, x, y, swiped: false };
  }

  onCellTap(r, c) {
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
    const runs = this.board.findMatch3Runs();

    if (runs.length === 0) {
      this.swapCells(r1, c1, r2, c2);
      this.render();
      return;
    }

    this.moves--;
    this.pulseAvatar();
    this.processRuns(runs, { r: r2, c: c2 });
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
      if (len >= 5) {
        const anchor = run.cells.find(([r, c]) => r === pivot.r && c === pivot.c) || run.cells[Math.floor(len / 2)];
        spawns.push({ r: anchor[0], c: anchor[1], type: 'disco' });
      } else if (len === 4) {
        const anchor = run.cells.find(([r, c]) => r === pivot.r && c === pivot.c) || run.cells[1];
        spawns.push({ r: anchor[0], c: anchor[1], type: 'rocket' });
      }
    });

    if (runs.length >= 2 && spawns.length === 0) {
      spawns.push({ r: pivot.r, c: pivot.c, type: 'tnt' });
    }

    this.applyClearAndGravity([...cleared].map(k => k.split(',').map(Number)), spawns);

    setTimeout(() => {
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

  resolveMove(cells, spendMove) {
    this.applyClearAndGravity(cells, []);
    if (spendMove) this.moves--;
    this.render();
    this.checkEnd();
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
          color: Math.floor(Math.random() * 4),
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
          } else if (cell.booster === 'rocket') {
            div.classList.add('rocket');
            div.textContent = '🚀';
          } else if (cell.booster === 'disco') {
            div.classList.add('disco');
            div.textContent = '🪩';
          } else {
            div.classList.add(`c${cell.color}`);
            div.textContent = ['🔴','🟢','🔵','🟡'][cell.color];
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
