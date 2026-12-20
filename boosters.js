const Boosters = {
  trigger(board, r, c, type, cleared, processed = new Set(), targetColor = null) {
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
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) toCheck.push([nr, nc]);
        }
      }
    } else if (type === 'rocket_h') {
      for (let nc = 0; nc < cols; nc++) toCheck.push([r, nc]);
    } else if (type === 'rocket_v') {
      for (let nr = 0; nr < rows; nr++) toCheck.push([nr, c]);
    } else if (type === 'combo_cross') {
      for (let nc = 0; nc < cols; nc++) toCheck.push([r, nc]);
      for (let nr = 0; nr < rows; nr++) toCheck.push([nr, c]);
    } else if (type === 'combo_tnt_rocket') {
      for (let dr = -1; dr <= 1; dr++) {
        const nr = r + dr;
        if (nr >= 0 && nr < rows) for (let nc = 0; nc < cols; nc++) toCheck.push([nr, nc]);
      }
      for (let dc = -1; dc <= 1; dc++) {
        const nc = c + dc;
        if (nc >= 0 && nc < cols) for (let nr = 0; nr < rows; nr++) toCheck.push([nr, nc]);
      }
    } else if (type === 'combo_mega_tnt') {
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) toCheck.push([nr, nc]);
        }
      }
    } else if (type === 'disco') {
      const colorToClear = targetColor !== null
        ? targetColor
        : (grid[r][c] && grid[r][c].kind === 'piece' ? grid[r][c].color : 0);
      for (let nr = 0; nr < rows; nr++) {
        for (let nc = 0; nc < cols; nc++) {
          const cell = grid[nr][nc];
          if (cell && cell.kind === 'piece' && cell.color === colorToClear) toCheck.push([nr, nc]);
        }
      }
    } else if (type === 'combo_disco_all') {
      for (let nr = 0; nr < rows; nr++) {
        for (let nc = 0; nc < cols; nc++) {
          const cell = grid[nr][nc];
          if (cell && cell.kind !== 'empty') toCheck.push([nr, nc]);
        }
      }
    }

    toCheck.forEach(([nr, nc]) => {
      const nKey = `${nr},${nc}`;
      cleared.add(nKey);
      const cell = grid[nr][nc];
      if (cell && cell.kind === 'piece' && cell.booster && !processed.has(nKey)) {
        this.trigger(board, nr, nc, cell.booster, cleared, processed, targetColor);
      }
    });
  }
};
