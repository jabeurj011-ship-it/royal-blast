const Boosters = {
  trigger(board, r, c, type, cleared, processed = new Set()) {
    const key = `${r},${c}`;
    if (processed.has(key)) return;
    processed.add(key);

    const { rows, cols, grid } = board;
    cleared.add(key);

    const toCheck = [];
    if (type === 'tnt') {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
            toCheck.push([nr, nc]);
          }
        }
      }
    } else if (type === 'rocket') {
      for (let nc = 0; nc < cols; nc++) toCheck.push([r, nc]);
    } else if (type === 'combo_tnt_rocket') {
      // Cross explosion (3 rows + 3 cols)
      for (let dr = -1; dr <= 1; dr++) {
        const nr = r + dr;
        if (nr >= 0 && nr < rows) {
          for (let nc = 0; nc < cols; nc++) toCheck.push([nr, nc]);
        }
      }
      for (let dc = -1; dc <= 1; dc++) {
        const nc = c + dc;
        if (nc >= 0 && nc < cols) {
          for (let nr = 0; nr < rows; nr++) toCheck.push([nr, nc]);
        }
      }
    }

    // Chain reaction if another booster is hit
    toCheck.forEach(([nr, nc]) => {
      const nKey = `${nr},${nc}`;
      cleared.add(nKey);
      const cell = grid[nr][nc];
      if (cell && cell.kind === 'piece' && cell.booster && !processed.has(nKey)) {
        this.trigger(board, nr, nc, cell.booster, cleared, processed);
      }
    });
  }
};
