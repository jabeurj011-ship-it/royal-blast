const TARGET_LABELS = { grass: 'عشب' };

class Game {
  constructor() {
    this.levelIndex = this.loadProgress();
    this.tools = this.loadTools();
    this.activeTool = null;
    this.selected = null;
    this.dragState = null;
    this.busy = false;
    this.score = 0;
    this.combo = 0;
    this.started = false;

    this.bindUI();
    this.bindBoardInput();
    this.bindOverlayButtons();

    // نبدأ من شاشة البداية
    document.getElementById('start-screen').classList.remove('hidden');
  }

  loadProgress() {
    const saved = parseInt(localStorage.getItem('royal_blast_level') || '0', 10);
    return isNaN(saved) || saved < 0 || saved >= LEVELS.length ? 0 : saved;
  }

  saveProgress(idx) {
    localStorage.setItem('royal_blast_level', String(idx));
  }

  loadTools() {
    try {
      const raw = localStorage.getItem('royal_blast_tools');
      if (raw) {
        const t = JSON.parse(raw);
        return {
          hammer: Math.max(0, t.hammer ?? 3),
          bomb: Math.max(0, t.bomb ?? 2)
        };
      }
    } catch (_) {}
    return { hammer: 3, bomb: 2 };
  }

  saveTools() {
    localStorage.setItem('royal_blast_tools', JSON.stringify(this.tools));
  }

  startLevel(idx) {
    this.levelIndex = idx % LEVELS.length;
    this.level = LEVELS[this.levelIndex];
    this.board = new Board(this.level);
    this.moves = this.level.moves;
    this.collected = {};
    this.score = 0;
    this.combo = 0;
    this.activeTool = null;
    this.selected = null;
    this.dragState = null;
    this.busy = false;
    this.hideEndScreen();
    this.render();
  }

  bindOverlayButtons() {
    document.getElementById('btn-start').addEventListener('click', () => {
      document.getElementById('start-screen').classList.add('hidden');
      this.started = true;
      this.startLevel(this.levelIndex);
    });

    document.getElementById('btn-next').addEventListener('click', () => {
      const next = (this.levelIndex + 1) % LEVELS.length;
      this.saveProgress(next);
      // مكافأة أدوات خفيفة عند الفوز
      this.tools.hammer = Math.min(5, this.tools.hammer + 1);
      this.tools.bomb = Math.min(4, this.tools.bomb + (Math.random() < 0.5 ? 1 : 0));
      this.saveTools();
      this.startLevel(next);
    });

    document.getElementById('btn-retry').addEventListener('click', () => {
      this.startLevel(this.levelIndex);
    });
  }

  bindUI() {
    document.querySelectorAll('.tool[data-tool]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (this.busy || !this.started) return;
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
    return rect.width + 5;
  }

  bindBoardInput() {
    const boardEl = document.getElementById('board');

    const startDrag = (clientX, clientY, pointerId = null) => {
      if (this.busy || this.moves <= 0 || !this.started) return;

      const boardRect = boardEl.getBoundingClientRect();
      const relX = clientX - boardRect.left;
      const relY = clientY - boardRect.top;
      if (relX < 0 || relY < 0 || relX > boardRect.width || relY > boardRect.height) return;

      const colW = boardRect.width / this.board.cols;
      const rowH = boardRect.height / this.board.rows;
      const c = Math.floor(relX / colW);
      const r = Math.floor(relY / rowH);
      if (!this.board.inBounds(r, c)) return;

      const cell = this.board.grid[r][c];
      if (!cell || cell.kind === 'empty') return;

      if (this.activeTool === 'hammer') {
        this.tools.hammer--;
        this.saveTools();
        this.activeTool = null;
        this.updateToolButtons();
        this.resolveMove([[r, c]], false);
        return;
      }

      if (this.activeTool === 'bomb') {
        this.tools.bomb--;
        this.saveTools();
        this.activeTool = null;
        this.updateToolButtons();
        const cleared = new Set();
        Boosters.trigger(this.board, r, c, 'barrel', cleared);
        this.resolveMove([...cleared].map(k => k.split(',').map(Number)), false);
        return;
      }

      const step = this.getStepPx();
      const sourceEl = this.getCellEl(r, c);
      if (sourceEl) {
        sourceEl.classList.add('dragging');
        sourceEl.style.transform = 'translate3d(0px, 0px, 0) scale(1.12)';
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

      const dx = clientX - st.startX;
      const dy = clientY - st.startY;
      if (!st.axis && (Math.abs(dx) > 4 || Math.abs(dy) > 4)) st.axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';

      let offset = 0;
      let nr = st.r, nc = st.c;
      if (st.axis === 'x') {
        const sign = dx >= 0 ? 1 : -1;
        nc = st.c + sign;
        if (!this.board.inBounds(nr, nc) || this.board.grid[nr][nc].kind === 'empty') {
          offset = Math.max(-st.step * 0.28, Math.min(st.step * 0.28, dx));
        } else {
          offset = Math.max(-st.step, Math.min(st.step, dx));
          st.target = { r: nr, c: nc };
        }
      } else if (st.axis === 'y') {
        const sign = dy >= 0 ? 1 : -1;
        nr = st.r + sign;
        if (!this.board.inBounds(nr, nc) || this.board.grid[nr][nc].kind === 'empty') {
          offset = Math.max(-st.step * 0.28, Math.min(st.step * 0.28, dy));
        } else {
          offset = Math.max(-st.step, Math.min(st.step, dy));
          st.target = { r: nr, c: nc };
        }
      }

      if (st.sourceEl) {
        if (st.axis === 'x') st.sourceEl.style.transform = `translate3d(${offset}px, 0, 0) scale(1.12)`;
        if (st.axis === 'y') st.sourceEl.style.transform = `translate3d(0, ${offset}px, 0) scale(1.12)`;
      }

      const nextTargetEl = st.target ? this.getCellEl(st.target.r, st.target.c) : null;
      if (st.targetEl && st.targetEl !== nextTargetEl) {
        st.targetEl.style.transform = '';
        st.targetEl.classList.remove('drag-neighbor');
        st.targetEl = null;
      }

      if (nextTargetEl) {
        nextTargetEl.classList.add('drag-neighbor');
        if (st.axis === 'x') nextTargetEl.style.transform = `translate3d(${-offset}px, 0, 0)`;
        if (st.axis === 'y') nextTargetEl.style.transform = `translate3d(0, ${-offset}px, 0)`;
        st.targetEl = nextTargetEl;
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

      const movedDist = Math.hypot(clientX - st.startX, clientY - st.startY);
      const target = st.target;
      const r1 = st.r, c1 = st.c;

      this.clearDragVisuals();
      this.dragState = null;

      if (st.committed) return;
      if (movedDist < 10) this.onCellTap(r1, c1);
      else if (target) {
        this.selected = null;
        this.animateSwapAndCommit(r1, c1, target.r, target.c);
      }
    };

    if (window.PointerEvent) {
      boardEl.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        try { boardEl.setPointerCapture(e.pointerId); } catch (_) {}
        startDrag(e.clientX, e.clientY, e.pointerId);
      });
      boardEl.addEventListener('pointermove', (e) => {
        e.preventDefault();
        moveDrag(e.clientX, e.clientY, e.pointerId);
      });
      const finishPointer = (e) => {
        e.preventDefault();
        endDrag(e.clientX, e.clientY, e.pointerId);
      };
      boardEl.addEventListener('pointerup', finishPointer);
      boardEl.addEventListener('pointercancel', finishPointer);
    }
  }

  animateSwapAndCommit(r1, c1, r2, c2) {
    if (this.busy) return;
    this.busy = true;

    const el1 = this.getCellEl(r1, c1);
    const el2 = this.getCellEl(r2, c2);
    const step = this.getStepPx();
    const dx = (c2 - c1) * step;
    const dy = (r2 - r1) * step;

    if (el1 && el2) {
      el1.classList.add('swap-move');
      el2.classList.add('swap-move');
      requestAnimationFrame(() => {
        el1.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(1.06)`;
        el2.style.transform = `translate3d(${-dx}px, ${-dy}px, 0) scale(1.06)`;
      });
      setTimeout(() => this.trySwap(r1, c1, r2, c2), 210);
    } else {
      this.trySwap(r1, c1, r2, c2);
    }
  }

  clearDragVisuals() {
    const st = this.dragState;
    if (!st) return;
    if (st.sourceEl) {
      st.sourceEl.classList.remove('dragging');
      st.sourceEl.style.transform = '';
      st.sourceEl.style.zIndex = '';
    }
    if (st.targetEl) {
      st.targetEl.classList.remove('drag-neighbor');
      st.targetEl.style.transform = '';
      st.targetEl.style.zIndex = '';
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
    this.animateSwapAndCommit(r1, c1, r, c);
  }

  trySwap(r1, c1, r2, c2) {
    const a = this.board.grid[r1][c1];
    const b = this.board.grid[r2][c2];
    if (!a || !b || a.kind !== 'piece' || b.kind !== 'piece') {
      this.busy = false;
      return;
    }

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

    // إرجاع التبديل إذا لم يكن هناك تطابق
    this.swapCells(r1, c1, r2, c2);
    this.render();
    this.shakeCells([[r1, c1], [r2, c2]]);
    this.busy = false;
  }

  processMatches(runs, clusters, pivot) {
    this.busy = true;
    this.combo++;
    const cleared = new Set();
    const spawns = [];
    const usedAnchors = new Set();

    runs.forEach(run => {
      run.cells.forEach(([r, c]) => cleared.add(`${r},${c}`));
    });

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

    // نقاط: أساس + مكافأة كومبو
    const basePoints = cleared.size * 10;
    const comboBonus = Math.max(0, (this.combo - 1) * 15);
    this.score += basePoints + comboBonus;
    if (this.combo >= 2) this.showComboToast(this.combo);

    const coords = [...cleared].map(k => k.split(',').map(Number));
    this.animateClear(coords);

    setTimeout(() => {
      this.applyClearAndGravity(coords, spawns);
      const nextRuns = this.board.findMatch3Runs();
      const nextClusters = this.board.findConnectedClusters(5);
      if (nextRuns.length > 0 || nextClusters.length > 0) {
        const fallbackPivot = (nextClusters[0] && nextClusters[0].cells[0]) ||
                              (nextRuns[0] && nextRuns[0].cells[0]) || pivot;
        this.processMatches(nextRuns, nextClusters, fallbackPivot);
      } else {
        this.combo = 0;
        this.busy = false;
        this.render();
        this.checkEnd();
      }
    }, 200);
  }

  showComboToast(combo) {
    const el = document.getElementById('combo-toast');
    el.textContent = combo >= 4 ? `🔥 سلسلة ×${combo}!` : `سلسلة ×${combo}`;
    el.classList.remove('hidden');
    // إعادة التشغيل للأنيميشن
    el.style.animation = 'none';
    void el.offsetWidth;
    el.style.animation = '';
    setTimeout(() => el.classList.add('hidden'), 700);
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
    coords.forEach(([r, c]) => {
      const el = this.getCellEl(r, c);
      if (el) el.classList.add('pop-clear');
    });
  }

  resolveMove(cells, spendMove) {
    this.busy = true;
    this.combo = 0;
    // نقاط للأدوات
    this.score += cells.length * 8;
    this.animateClear(cells);
    setTimeout(() => {
      this.applyClearAndGravity(cells, []);
      if (spendMove) this.moves--;
      // دعم السلاسل بعد استخدام الأدوات
      const nextRuns = this.board.findMatch3Runs();
      const nextClusters = this.board.findConnectedClusters(5);
      if (nextRuns.length > 0 || nextClusters.length > 0) {
        const pivot = (nextClusters[0] && nextClusters[0].cells[0]) ||
                      (nextRuns[0] && nextRuns[0].cells[0]) || { r: 0, c: 0 };
        this.processMatches(nextRuns, nextClusters, pivot);
      } else {
        this.busy = false;
        this.render();
        this.checkEnd();
      }
    }, 160);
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
      }
    });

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
  }

  checkEnd() {
    const done = Object.entries(this.level.targets).every(
      ([k, v]) => (this.collected[k] || 0) >= v
    );
    if (done) {
      this.showEndScreen(true);
    } else if (this.moves <= 0) {
      this.showEndScreen(false);
    }
  }

  showEndScreen(won) {
    const screen = document.getElementById('end-screen');
    const icon = document.getElementById('end-icon');
    const title = document.getElementById('end-title');
    const msg = document.getElementById('end-message');
    const btnNext = document.getElementById('btn-next');
    const btnRetry = document.getElementById('btn-retry');

    document.getElementById('end-score').textContent = this.score;
    document.getElementById('end-level').textContent = this.level.id;

    if (won) {
      icon.textContent = '🎉';
      title.textContent = 'مبروك!';
      msg.textContent = `أنهيت المرحلة ${this.level.id} بنجاح`;
      btnNext.classList.remove('hidden');
      btnNext.style.display = '';
      btnRetry.textContent = 'إعادة المرحلة';
    } else {
      icon.textContent = '😔';
      title.textContent = 'انتهت الحركات';
      msg.textContent = 'حاول مرة أخرى، يمكنك فعلها!';
      btnNext.style.display = 'none';
      btnRetry.textContent = 'إعادة المحاولة';
    }

    screen.classList.remove('hidden');
  }

  hideEndScreen() {
    document.getElementById('end-screen').classList.add('hidden');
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
        } else {
          if (cell.dropped) {
            div.classList.add('drop-in');
            cell.dropped = false;
          }
          if (cell.grass) div.classList.add('grass');
          if (cell.booster === 'barrel') {
            div.classList.add('barrel');
            div.textContent = '🛢️';
          } else if (cell.booster === 'rocket_h') {
            div.classList.add('rocket_h');
            div.textContent = '➡️';
          } else if (cell.booster === 'rocket_v') {
            div.classList.add('rocket_v');
            div.textContent = '⬇️';
          } else {
            div.classList.add(`c${cell.color}`);
          }
        }
        boardEl.appendChild(div);
      }
    }

    document.getElementById('moves').textContent = this.moves;
    document.getElementById('score').textContent = this.score;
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
