const TARGET_LABELS = { grass: 'عشب', safe: 'خزائن' };

class Game {
  constructor() {
    this.levelIndex = this.loadProgress();
    this.tools = { hammer: 3, bomb: 2 };
    this.activeTool = null;
    this.busy = false;
    this.bindUI();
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
          this.activeTool = this.activeTool === tool ? null : tool;
          this.updateToolButtons();
        }
      });
    });
  }

  updateToolButtons() {
    document.querySelectorAll('.tool[data-tool]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tool === this.activeTool);
    });
    document.getElementById('hammer-count').textContent = this.tools.hammer;
    document.getElementById('bomb-count').textContent = this.tools.bomb;
  }

  onCellClick(r, c) {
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
      this.resolveMove([...cleared].map(k => k.split(',').map(Number)), true);
      return;
    }

    const group = this.board.findConnectedGroup(r, c);
    if (group.length < 3) return;

    let spawn = null;
    if (group.length >= 6) spawn = { r, c, type: 'disco' };
    else if (group.length >= 5) spawn = { r, c, type: 'tnt' };
    else if (group.length === 4) spawn = { r, c, type: 'rocket' };

    this.resolveMove(group, true, spawn ? [spawn] : []);
  }

  resolveMove(cells, spendMove, spawns = []) {
    this.busy = true;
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
    if (spendMove) this.moves--;
    this.busy = false;
    this.render();
    this.checkEnd();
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
        div.addEventListener('click', () => this.onCellClick(r, c));
        boardEl.appendChild(div);
      }
    }

    document.getElementById('moves').textContent = this.moves;
    document.getElementById('level-badge').textContent = `المرحلة ${this.level.id}`;
    this.updateToolButtons();
    const targetsEl = document.getElementById('targets');
    targetsEl.innerHTML = Object.entries(this.level.targets)
      .map(([k, need]) => `<span class="target-pill">${TARGET_LABELS[k] || k}: ${this.collected[k] || 0}/${need}</span>`)
      .join('');
  }
}

window.addEventListener('DOMContentLoaded', () => new Game());
