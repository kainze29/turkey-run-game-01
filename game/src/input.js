// Keyboard and mouse input, translated into game actions. The game reads
// only these flags, so the same code serves real players and the autopilot
// used for screenshots.
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.jumpPressed = false;
    this.slideHeld = false;
    this.dashPressed = false;
    this.hidePressed = false;
    this.confirmPressed = false;
    this.pausePressed = false;
    this.clickX = -1;
    this.clickY = -1;
    this.hasClick = false;
    this.keys = new Set();
    this.onFirstGesture = null;
    this.boundKeyDown = (e) => this.keyDown(e);
    this.boundKeyUp = (e) => this.keyUp(e);
    this.boundMouseDown = (e) => this.mouseDown(e);
    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('keyup', this.boundKeyUp);
    canvas.addEventListener('mousedown', this.boundMouseDown);
  }

  gesture() {
    if (this.onFirstGesture) this.onFirstGesture();
  }

  keyDown(e) {
    const code = e.code;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) e.preventDefault();
    if (e.repeat) return;
    this.gesture();
    this.keys.add(code);
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') this.jumpPressed = true;
    if (code === 'ArrowDown' || code === 'KeyS') this.slideHeld = true;
    if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyX') this.dashPressed = true;
    if (code === 'KeyH') this.hidePressed = true;
    if (code === 'Enter' || code === 'KeyR') this.confirmPressed = true;
    if (code === 'KeyP' || code === 'Escape') this.pausePressed = true;
    if (code === 'KeyM') this.mutePressed = true;
  }

  keyUp(e) {
    this.keys.delete(e.code);
    if (e.code === 'ArrowDown' || e.code === 'KeyS') this.slideHeld = false;
  }

  mouseDown(e) {
    this.gesture();
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    this.clickX = (e.clientX - rect.left) * scaleX;
    this.clickY = (e.clientY - rect.top) * scaleY;
    this.hasClick = true;
    this.jumpPressed = true;
  }

  /** Consume the edge-triggered flags once the game has read them. */
  endFrame() {
    this.jumpPressed = false;
    this.dashPressed = false;
    this.hidePressed = false;
    this.confirmPressed = false;
    this.pausePressed = false;
    this.mutePressed = false;
    this.hasClick = false;
  }
}
