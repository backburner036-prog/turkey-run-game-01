// Gobble Dash — input: keyboard sampled every frame plus mouse clicks on buttons.
// One job: turn keys and clicks into a clean input state for the world step.
import { CANVAS } from './config.js';

export function createInput(canvas) {
  const input = {
    left: false,
    right: false,
    jump: false, // edge-triggered: true for one frame after Space / ArrowUp
    down: false,
    jumpQueued: false,
    click: null, // { x, y } in canvas coordinates, consumed by main
    anyKey: false,
  };

  const keyMap = {
    ArrowLeft: 'left',
    KeyA: 'left',
    ArrowRight: 'right',
    KeyD: 'right',
    ArrowDown: 'down',
    KeyS: 'down',
  };

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    input.anyKey = true;
    const field = keyMap[event.code];
    if (field) {
      input[field] = true;
      event.preventDefault();
      return;
    }
    if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
      input.jumpQueued = true;
      event.preventDefault();
    }
  });

  window.addEventListener('keyup', (event) => {
    const field = keyMap[event.code];
    if (field) input[field] = false;
  });

  window.addEventListener('blur', () => {
    input.left = false;
    input.right = false;
    input.down = false;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS.width / rect.width;
    const scaleY = CANVAS.height / rect.height;
    input.click = {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
    input.anyKey = true;
  });

  return input;
}

// Called once per frame: edge-triggered jump becomes this frame's `jump`.
export function sampleInput(input) {
  const sampled = {
    left: input.left,
    right: input.right,
    jump: input.jumpQueued,
    down: input.down,
  };
  input.jumpQueued = false;
  return sampled;
}

export function takeClick(input) {
  const click = input.click;
  input.click = null;
  return click;
}
