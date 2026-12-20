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
  }

  inBounds(r, c) {
    return r >= 0 && r < this.rows && c >= 0 && c < this.cols;
  }

  isMatchable(cell) {
    return cell && cell.kind === 'piece' && !cell.booster;
  }

  findConnectedGroup(r, c) {
    const start = this.grid[r][c];
    if (!this.isMatchable(start)) return [];
    const targetColor = start.color;
    const visited = new Set();
    const stack = [[r, c]];
    const group = [];

    while (stack.length) {
      const [cr, cc] = stack.pop();
      const key = `${cr},${cc}`;
      if (visited.has(key)) continue;
      visited.add(key);

      const cell = this.grid[cr][cc];
      if (this.isMatchable(cell) && cell.color === targetColor) {
        group.push([cr, cc]);
        [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dr, dc]) => {
          const nr = cr + dr, nc = cc + dc;
          if (this.inBounds(nr, nc)) stack.push([nr, nc]);
        });
      }
    }
    return group;
  }

  findAdjacentBooster(r, c) {
    for (const [dr, dc] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nr = r + dr, nc = c + dc;
      if (this.inBounds(nr, nc)) {
        const cell = this.grid[nr][nc];
        if (cell && cell.kind === 'piece' && cell.booster) {
          return { r: nr, c: nc, booster: cell.booster };
        }
      }
    }
    return null;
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
            this.grid[nr][nc] = { kind: 'piece', color: Math.floor(Math.random() * 4), grass: false };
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
            this.grid[writeRow][c] = cell;
            this.grid[r][c] = { kind: 'cleared' };
          }
          writeRow--;
        }
      }
      for (let r = writeRow; r >= 0; r--) {
        const cell = this.grid[r][c];
        if (!cell || cell.kind === 'cleared') {
          this.grid[r][c] = { kind: 'piece', color: Math.floor(Math.random() * 4), grass: false };
        }
      }
    }
  }
}
