// Moonlight Derby — reins: keyboard, mouse aim, formation keys, click pass.
export class Reins {
  constructor(canvas) {
    this.held = new Set();
    this.hit = new Set();
    this.mouse = { x: 480, y: 320, clicked: false };
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
      const k = e.key.toLowerCase();
      if (!e.repeat) this.hit.add(k);
      this.held.add(k);
    });
    window.addEventListener('keyup', (e) => this.held.delete(e.key.toLowerCase()));
    canvas.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouse.x = ((e.clientX - r.left) / r.width) * 960;
      this.mouse.y = ((e.clientY - r.top) / r.height) * 640;
    });
    canvas.addEventListener('mousedown', (e) => {
      if (e.button === 0) this.mouse.clicked = true;
    });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  vec() {
    let x = 0;
    let y = 0;
    if (this.held.has('a') || this.held.has('arrowleft')) x -= 1;
    if (this.held.has('d') || this.held.has('arrowright')) x += 1;
    if (this.held.has('w') || this.held.has('arrowup')) y -= 1;
    if (this.held.has('s') || this.held.has('arrowdown')) y += 1;
    if (x && y) { x *= Math.SQRT1_2; y *= Math.SQRT1_2; }
    return { x, y };
  }

  get dash() { return this.held.has('shift'); }
  get shoot() { return this.pop(' '); }
  get pass() { return this.pop('x') || this.pop('k'); }
  get again() { return this.pop('r'); }
  get go() { return this.pop('enter') || this.pop(' '); }
  get click() { const c = this.mouse.clicked; this.mouse.clicked = false; return c; }
  get shapeDef() { return this.pop('1'); }
  get shapeBal() { return this.pop('2'); }
  get shapeAtt() { return this.pop('3'); }

  pop(k) {
    if (this.hit.has(k)) { this.hit.delete(k); return true; }
    return false;
  }

  clear() { this.hit.clear(); }
}
