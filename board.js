class Board {
  constructor(level) {
    this.rows = level.rows;
    this.cols = level.cols;
    this.grid = level.layout.map(row =>
      row.map(cell => {
        if (cell === 'grass') return { kind: 'piece', color: Math.floor(Math.random() * 4), grass: true };
        if (cell === -1) return { kind: 'empty' };
        return { kind: 'piece', color: cell, grass: false };
      })
    );
    this.sanitizeBoard(true);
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

  hasForbiddenClusters() {
    if (this.findMatch3Runs().length > 0) return true;
    for (let r = 0; r < this.rows - 1; r++) {
      for (let c = 0; c < this.cols - 1; c++) {
        const a = this.grid[r][c];
        const b = this.grid[r][c + 1];
        const d = this.grid[r + 1][c];
        const e = this.grid[r + 1][c + 1];
        if (this.isMatchable(a) && this.isMatchable(b) && this.isMatchable(d) && this.isMatchable(e)) {
          if (a.color === b.color && a.color === d.color && a.color === e.color) return true;
        }
      }
    }
    return false;
  }

  pickSafeColor(r, c, fallbackColor = 0) {
    const counts = [0, 0, 0, 0];
    const forbidden = new Set();

    [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dr, dc]) => {
      const nr = r + dr, nc = c + dc;
      if (this.inBounds(nr, nc) && this.isMatchable(this.grid[nr][nc])) {
        counts[this.grid[nr][nc].color]++;
      }
    });

    if (c >= 2 && this.isMatchable(this.grid[r][c-1]) && this.isMatchable(this.grid[r][c-2]) && this.grid[r][c-1].color === this.grid[r][c-2].color) forbidden.add(this.grid[r][c-1].color);
    if (c + 2 < this.cols && this.isMatchable(this.grid[r][c+1]) && this.isMatchable(this.grid[r][c+2]) && this.grid[r][c+1].color === this.grid[r][c+2].color) forbidden.add(this.grid[r][c+1].color);
    if (c > 0 && c + 1 < this.cols && this.isMatchable(this.grid[r][c-1]) && this.isMatchable(this.grid[r][c+1]) && this.grid[r][c-1].color === this.grid[r][c+1].color) forbidden.add(this.grid[r][c-1].color);
    if (r >= 2 && this.isMatchable(this.grid[r-1][c]) && this.isMatchable(this.grid[r-2][c]) && this.grid[r-1][c].color === this.grid[r-2][c].color) forbidden.add(this.grid[r-1][c].color);
    if (r + 2 < this.rows && this.isMatchable(this.grid[r+1][c]) && this.isMatchable(this.grid[r+2][c]) && this.grid[r+1][c].color === this.grid[r+2][c].color) forbidden.add(this.grid[r+1][c].color);
    if (r > 0 && r + 1 < this.rows && this.isMatchable(this.grid[r-1][c]) && this.isMatchable(this.grid[r+1][c]) && this.grid[r-1][c].color === this.grid[r+1][c].color) forbidden.add(this.grid[r-1][c].color);

    const blocks2x2 = [
      [[0,1],[1,0],[1,1]],
      [[0,-1],[1,-1],[1,0]],
      [[-1,0],[-1,1],[0,1]],
      [[-1,-1],[-1,0],[0,-1]]
    ];
    blocks2x2.forEach(pat => {
      const cols = pat.map(([dr, dc]) => this.inBounds(r+dr, c+dc) && this.isMatchable(this.grid[r+dr][c+dc]) ? this.grid[r+dr][c+dc].color : null);
      if (cols[0] !== null && cols[0] === cols[1] && cols[1] === cols[2]) forbidden.add(cols[0]);
    });

    const candidates = [0, 1, 2, 3].filter(col => !forbidden.has(col));
    if (candidates.length > 0) {
      candidates.sort((a, b) => counts[a] - counts[b]);
      return candidates[0];
    }
    return (fallbackColor + 1) % 4;
  }

  sanitizeBoard(markDropped = false) {
    for (let pass = 0; pass < 6; pass++) {
      if (!this.hasForbiddenClusters()) break;
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const cell = this.grid[r][c];
          if (!this.isMatchable(cell)) continue;
          const nextColor = this.pickSafeColor(r, c, cell.color);
          if (nextColor !== cell.color) {
            cell.color = nextColor;
            if (markDropped) cell.dropped = true;
          }
        }
      }
    }
  }

  shuffleColors() {
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const cell = this.grid[r][c];
        if (this.isMatchable(cell)) {
          cell.color = Math.floor(Math.random() * 4);
          cell.dropped = true;
        }
      }
    }
    this.sanitizeBoard(true);
  }

  findMatch3Runs() {
    const runs = [];
    for (let r = 0; r < this.rows; r++) {
      let c = 0;
      while (c < this.cols) {
        const start = this.grid[r][c];
        if (!this.isMatchable(start)) { c++; continue; }
        let end = c + 1;
        while (end < this.cols && this.isMatchable(this.grid[r][end]) && this.grid[r][end].color === start.color) end++;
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
        while (end < this.rows && this.isMatchable(this.grid[end][c]) && this.grid[end][c].color === start.color) end++;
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

  findSquareMatches() {
    const squares = [];
    for (let r = 0; r < this.rows - 1; r++) {
      for (let c = 0; c < this.cols - 1; c++) {
        const cells = [
          this.grid[r][c], this.grid[r][c + 1],
          this.grid[r + 1][c], this.grid[r + 1][c + 1]
        ];
        if (cells.every(cell => this.isMatchable(cell) && cell.color === cells[0].color)) {
          squares.push({ color: cells[0].color, cells: [[r,c],[r,c+1],[r+1,c],[r+1,c+1]] });
        }
      }
    }
    return squares;
  }

  findConnectedClusters(minSize = 5) {
    const visited = new Set();
    const clusters = [];

    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const key = `${r},${c}`;
        if (visited.has(key)) continue;
        const start = this.grid[r][c];
        if (!this.isMatchable(start)) continue;

        const color = start.color;
        const queue = [[r, c]];
        const cells = [];
        visited.add(key);

        while (queue.length) {
          const [cr, cc] = queue.shift();
          cells.push([cr, cc]);
          [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dr, dc]) => {
            const nr = cr + dr, nc = cc + dc;
            const nKey = `${nr},${nc}`;
            if (!this.inBounds(nr, nc) || visited.has(nKey)) return;
            const next = this.grid[nr][nc];
            if (this.isMatchable(next) && next.color === color) {
              visited.add(nKey);
              queue.push([nr, nc]);
            }
          });
        }

        if (cells.length >= minSize) clusters.push({ color, cells });
      }
    }
    return clusters;
  }

  applyGravity(sanitize = true) {
    for (let c = 0; c < this.cols; c++) {
      let writeRow = this.rows - 1;
      for (let r = this.rows - 1; r >= 0; r--) {
        const cell = this.grid[r][c];
        if (!cell) continue;
        if (cell.kind === 'empty') {
          // V35 FIX: Holes are barriers. Only reset the write cursor when it
          // sits at the hole row. This keeps cleared cells above the hole
          // fillable from above without lifting pieces past the barrier.
          if (writeRow === r) writeRow = r - 1;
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
          this.grid[r][c] = {
            kind: 'piece',
            color: this.pickSafeColor(r, c, Math.floor(Math.random() * 4)),
            grass: false,
            dropped: true
          };
        }
      }
    }
    if (sanitize) this.sanitizeBoard(true);
  }
}