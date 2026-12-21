class Board {
  constructor(level) {
    this.rows = level.rows;
    this.cols = level.cols;
    this.grid = level.layout.map(row =>
      row.map(cell => {
        if (cell === 'safe2') return { kind: 'obstacle', type: 'safe', hp: 2 };
        if (cell === 'grass') return { kind: 'piece', color: Math.floor(Math.random() * 4), grass: true };
        if (cell === -1) return { kind: 'empty' };
        return { kind: 'piece', color: cell, grass: false };
      })
    );
    this.resolveInitialMatches();
  }

  resolveInitialMatches() {
    let guard = 0;
    while (guard++ < 20) {
      const runs = this.findMatch3Runs();
      if (runs.length === 0) break;
      runs.forEach(run => {
        const [r, c] = run.cells[Math.floor(run.cells.length / 2)];
        const cell = this.grid[r][c];
        if (cell && cell.kind === 'piece') {
          const forbidden = new Set([run.color]);
          if (c > 0 && this.grid[r][c - 1]?.kind === 'piece') forbidden.add(this.grid[r][c - 1].color);
          if (c + 1 < this.cols && this.grid[r][c + 1]?.kind === 'piece') forbidden.add(this.grid[r][c + 1].color);
          if (r > 0 && this.grid[r - 1][c]?.kind === 'piece') forbidden.add(this.grid[r - 1][c].color);
          if (r + 1 < this.rows && this.grid[r + 1][c]?.kind === 'piece') forbidden.add(this.grid[r + 1][c].color);
          const choices = [0, 1, 2, 3].filter(col => !forbidden.has(col));
          cell.color = choices.length ? choices[0] : (cell.color + 1) % 4;
        }
      });
    }
  }

  inBounds(r, c) {
    return r >= 0 && r < this.rows && c >= 0 && c < this.cols;
  }

  areAdjacent(r1, c1, r2, c2) {
    return Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1;
  }

  isMatchable(cell) {
    return cell && cell.kind === 'piece' && !cell.booster;
  }

  findMatch3Runs() {
    const runs = [];

    for (let r = 0; r < this.rows; r++) {
      let c = 0;
      while (c < this.cols) {
        const start = this.grid[r][c];
        if (!this.isMatchable(start)) { c++; continue; }
        let end = c + 1;
        while (end < this.cols && this.isMatchable(this.grid[r][end]) && this.grid[r][end].color === start.color) {
          end++;
        }
        if (end - c >= 3) {
          const cells = [];
          for (let k = c; k < end; k++) cells.push([r, k]);
          runs.push({ dir: 'h', color: start.color, cells });
        }
        c = end;
      }
    }

    for (let c = 0; c < this.cols; c++) {
      let r = 0;
      while (r < this.rows) {
        const start = this.grid[r][c];
        if (!this.isMatchable(start)) { r++; continue; }
        let end = r + 1;
        while (end < this.rows && this.isMatchable(this.grid[end][c]) && this.grid[end][c].color === start.color) {
          end++;
        }
        if (end - r >= 3) {
          const cells = [];
          for (let k = r; k < end; k++) cells.push([k, c]);
          runs.push({ dir: 'v', color: start.color, cells });
        }
        r = end;
      }
    }

    return runs;
  }

  damageAdjacentObstacles(cells, targetsCollected) {
    const hit = new Set();
    cells.forEach(([r, c]) => {
      [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dr, dc]) => {
        const nr = r + dr, nc = c + dc;
        const key = `${nr},${nc}`;
        if (!this.inBounds(nr, nc) || hit.has(key)) return;
        const cell = this.grid[nr][nc];
        if (cell && cell.kind === 'obstacle' && cell.type === 'safe') {
          hit.add(key);
          cell.hp -= 1;
          if (cell.hp <= 0) {
            this.grid[nr][nc] = { kind: 'piece', color: Math.floor(Math.random() * 4), grass: false, dropped: true };
            targetsCollected.safe = (targetsCollected.safe || 0) + 1;
          }
        }
      });
    });
  }

  applyGravity() {
    for (let c = 0; c < this.cols; c++) {
      let writeRow = this.rows - 1;
      for (let r = this.rows - 1; r >= 0; r--) {
        const cell = this.grid[r][c];
        if (!cell) continue;
        if (cell.kind === 'obstacle' || cell.kind === 'empty') {
          writeRow = r - 1;
          continue;
        }
        if (cell.kind !== 'cleared') {
          if (writeRow !== r) {
            cell.dropped = true;
            this.grid[writeRow][c] = cell;
            this.grid[r][c] = { kind: 'cleared' };
          }
          writeRow--;
        }
      }
      for (let r = writeRow; r >= 0; r--) {
        const cell = this.grid[r][c];
        if (!cell || cell.kind === 'cleared') {
          this.grid[r][c] = { kind: 'piece', color: Math.floor(Math.random() * 4), grass: false, dropped: true };
        }
      }
    }
  }
}
