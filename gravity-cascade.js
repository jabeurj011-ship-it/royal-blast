/**
 * COLOR KINGDOM — Gravity + Cascade Engine
 * Resolves clear -> gravity -> new matches repeatedly until the board settles.
 * This is an original integration based on the supplied reference implementation.
 */
class GravityCascade {
  constructor(options) {
    this.opts = { minClusterSize: 5, ...options };
    this.running = false;
    this.combo = 0;
  }

  runAfterClear(coords, spawns = [], pivot = { r: 0, c: 0 }) {
    if (this.running) return;
    this.running = true;
    this.combo = 0;
    // Resolve from real animation completion, not guessed timer durations.
    this._applyAndContinue(coords, spawns, pivot);
  }

  async _applyAndContinue(coords, spawns, pivot) {
    try {
      if (coords.length && this.opts.animateClear) {
        await Promise.resolve(this.opts.animateClear(coords));
      }
      if (this.opts.onClearCells) {
        await Promise.resolve(this.opts.onClearCells(coords, spawns));
      }
      await this._checkForCascades(pivot);
    } catch (error) {
      this.running = false;
      this.combo = 0;
      this.opts.onError?.(error);
      this.opts.onSettled?.();
    }
  }

  async _checkForCascades(pivot) {
    const runs = this.opts.findMatch3Runs?.() || [];
    const clusters = this.opts.findClusters?.(this.opts.minClusterSize) || [];
    const squares = this.opts.findSquares?.() || [];

    if (!runs.length && !clusters.length && !squares.length) {
      this.running = false;
      this.combo = 0;
      this.opts.onSettled?.();
      return;
    }

    this.combo += 1;
    this.opts.onCascadeStep?.(this.combo);
    const { coords, spawns } = this._collectClearsAndSpawns(runs, clusters, squares, pivot);
    const nextPivot = this._pickPivot(clusters, squares, runs, pivot);
    await this._applyAndContinue(coords, spawns, nextPivot);
  }

  _collectClearsAndSpawns(runs, clusters, squares, pivot) {
    const cleared = new Set();
    const spawns = [];
    const anchors = new Set();
    const addSpawn = (anchor, type, color) => {
      const key = `${anchor[0]},${anchor[1]}`;
      if (anchors.has(key)) return;
      anchors.add(key);
      spawns.push({ r: anchor[0], c: anchor[1], type, color });
    };

    runs.forEach(run => run.cells.forEach(([r, c]) => cleared.add(`${r},${c}`)));
    clusters.forEach(cluster => {
      cluster.cells.forEach(([r, c]) => cleared.add(`${r},${c}`));
      const anchor = cluster.cells.find(([r, c]) => r === pivot.r && c === pivot.c) || cluster.cells[0];
      if (cluster.cells.length >= 6) {
        addSpawn(anchor, Math.random() < 0.5 ? 'rocket_h' : 'rocket_v', cluster.color);
      } else if (cluster.cells.length === 5) {
        addSpawn(anchor, 'barrel', cluster.color);
      }
    });
    squares.forEach(square => {
      square.cells.forEach(([r, c]) => cleared.add(`${r},${c}`));
      const anchor = square.cells.find(([r, c]) => r === pivot.r && c === pivot.c) || square.cells[0];
      addSpawn(anchor, 'disco', square.color);
    });
    return { coords: [...cleared].map(k => k.split(',').map(Number)), spawns };
  }

  _pickPivot(clusters, squares, runs, fallback) {
    const group = squares[0] || clusters[0] || runs[0];
    return group?.cells?.length ? { r: group.cells[0][0], c: group.cells[0][1] } : fallback;
  }
}

if (typeof module !== 'undefined' && module.exports) module.exports = GravityCascade;
else window.GravityCascade = GravityCascade;
