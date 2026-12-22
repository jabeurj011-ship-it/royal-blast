const Boosters = {
  trigger(board, r, c, type, cleared, processed = new Set()) {
    const key = `${r},${c}`;
    if (processed.has(key)) return;
    processed.add(key);

    const { rows, cols, grid } = board;
    cleared.add(key);

    const toCheck = [];
    // برميل: يفجر 3×3 شامل المركز
    if (type === 'barrel' || type === 'tnt') {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) toCheck.push([nr, nc]);
        }
      }
    } else if (type === 'rocket_h') {
      for (let nc = 0; nc < cols; nc++) toCheck.push([r, nc]);
    } else if (type === 'rocket_v') {
      for (let nr = 0; nr < rows; nr++) toCheck.push([nr, c]);
    }

    toCheck.forEach(([nr, nc]) => {
      const nKey = `${nr},${nc}`;
      cleared.add(nKey);
      const cell = grid[nr][nc];
      // سلسلة تفاعل البونيس
      if (cell && cell.kind === 'piece' && cell.booster && !processed.has(nKey)) {
        this.trigger(board, nr, nc, cell.booster, cleared, processed);
      }
    });
  }
};
