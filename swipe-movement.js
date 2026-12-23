/* COLOR KINGDOM — direct finger-follow swipe engine.
 * Adapted from the user-provided SwipeMovement pattern; integrated with Game. */
class SwipeMovement {
  constructor(options) {
    this.opts = options;
    this.boardEl = options.boardEl;
    this.dragState = null;
    this.bound = false;
  }

  bind() {
    if (this.bound || !this.boardEl || !window.PointerEvent) return;
    this.bound = true;
    const el = this.boardEl;
    el.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      try { el.setPointerCapture(e.pointerId); } catch (_) {}
      this.start(e);
    }, { passive: false });
    el.addEventListener('pointermove', e => {
      if (!this.dragState) return;
      e.preventDefault();
      this.move(e);
    }, { passive: false });
    el.addEventListener('pointerup', e => {
      if (!this.dragState) return;
      e.preventDefault();
      this.end(e, false);
    }, { passive: false });
    el.addEventListener('pointercancel', e => this.end(e, true));
    el.addEventListener('lostpointercapture', e => {
      if (this.dragState && this.dragState.pointerId === e.pointerId) this.end(e, true);
    });
  }

  start(e) {
    const o = this.opts;
    if (o.isBusy() || !o.canMove()) return;
    const hit = document.elementFromPoint(e.clientX, e.clientY);
    const cellEl = hit?.closest?.('.cell');
    if (!cellEl || !this.boardEl.contains(cellEl)) return;
    const r = Number(cellEl.dataset.r), c = Number(cellEl.dataset.c);
    if (!o.inBounds(r, c) || o.isEmpty(r, c)) return;

    const tool = o.getActiveTool?.();
    if (tool === 'hammer') { o.onToolHammer?.(r, c); return; }
    if (tool === 'bomb') { o.onToolBomb?.(r, c); return; }

    const sourceEl = o.getCellEl(r, c);
    if (!sourceEl) return;
    this.dragState = {
      pointerId: e.pointerId, r, c, startX: e.clientX, startY: e.clientY,
      axis: null, target: null, sourceEl, targetEl: null, committed: false
    };
    sourceEl.classList.add('dragging');
    sourceEl.style.zIndex = '45';
    sourceEl.style.transform = 'translate3d(0,0,0) scale(1.08)';
  }

  move(e) {
    const s = this.dragState, o = this.opts;
    if (!s || s.committed || o.isBusy() || e.pointerId !== s.pointerId) return;
    const dx = e.clientX - s.startX, dy = e.clientY - s.startY;
    if (!s.axis && (Math.abs(dx) > 4 || Math.abs(dy) > 4))
      s.axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
    if (!s.axis) return;

    const raw = s.axis === 'x' ? dx : dy;
    const sign = raw >= 0 ? 1 : -1;
    const nr = s.r + (s.axis === 'y' ? sign : 0);
    const nc = s.c + (s.axis === 'x' ? sign : 0);
    const step = o.getStepPx(s.axis, s.r, s.c);
    const valid = o.inBounds(nr, nc) && !o.isEmpty(nr, nc);
    const offset = valid
      ? Math.max(-step, Math.min(step, raw))
      : Math.max(-step * 0.28, Math.min(step * 0.28, raw));
    s.target = valid ? { r: nr, c: nc } : null;

    // The selected tile follows the finger; its neighbour yields in reverse.
    s.sourceEl.style.transform = s.axis === 'x'
      ? `translate3d(${offset}px,0,0) scale(1.08)`
      : `translate3d(0,${offset}px,0) scale(1.08)`;
    const next = s.target ? o.getCellEl(nr, nc) : null;
    if (s.targetEl && s.targetEl !== next) {
      s.targetEl.classList.remove('drag-neighbor');
      s.targetEl.style.transform = '';
      s.targetEl.style.zIndex = '';
      s.targetEl = null;
    }
    if (next) {
      s.targetEl = next;
      next.classList.add('drag-neighbor');
      next.style.zIndex = '40';
      next.style.transform = s.axis === 'x'
        ? `translate3d(${-offset}px,0,0)`
        : `translate3d(0,${-offset}px,0)`;
    }

    // Commit at half a cell, while the finger is still moving.
    if (s.target && Math.abs(offset) >= step * 0.5) {
      const { r, c, target } = s;
      s.committed = true;
      this.clearVisuals(s);
      this.dragState = null;
      o.onSwap(r, c, target.r, target.c);
    }
  }

  end(e, cancelled) {
    const s = this.dragState;
    if (!s || e.pointerId !== s.pointerId) return;
    if (!cancelled) this.move(e);
    // move() may have committed and cleared the state.
    if (this.dragState !== s) return;
    const dx = e.clientX - s.startX;
    const dy = e.clientY - s.startY;
    const distance = Math.hypot(dx, dy);
    const target = s.target;
    const axisDistance = s.axis === 'x' ? Math.abs(dx) : s.axis === 'y' ? Math.abs(dy) : 0;
    const step = s.axis ? this.opts.getStepPx(s.axis, s.r, s.c) : 0;
    const crossedCommitThreshold = !!target && step > 0 && axisDistance >= step * 0.5;
    this.clearVisuals(s);
    this.dragState = null;
    if (cancelled) return;
    if (distance < 10) this.opts.onTap?.(s.r, s.c);
    else if (crossedCommitThreshold) this.opts.onSwap(s.r, s.c, target.r, target.c);
  }

  clearVisuals(s) {
    if (s.sourceEl) {
      s.sourceEl.classList.remove('dragging');
      s.sourceEl.style.transform = '';
      s.sourceEl.style.zIndex = '';
    }
    if (s.targetEl) {
      s.targetEl.classList.remove('drag-neighbor');
      s.targetEl.style.transform = '';
      s.targetEl.style.zIndex = '';
    }
  }
}
window.SwipeMovement = SwipeMovement;
