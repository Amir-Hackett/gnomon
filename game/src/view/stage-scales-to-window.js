// The table is a fixed 1280 x 800 stage, scaled to fit any window and centred. Pointer positions
// are mapped back into stage coordinates.

export const STAGE = { width: 1280, height: 800 };

export function createStage(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0, ratio: 1 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    view.ratio = ratio;
    view.scale = Math.min(canvas.width / STAGE.width, canvas.height / STAGE.height);
    view.x = (canvas.width - STAGE.width * view.scale) / 2;
    view.y = (canvas.height - STAGE.height * view.scale) / 2;
  }

  function begin() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0d0f24';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
  }

  function toStage(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const px = (clientX - rect.left) * view.ratio;
    const py = (clientY - rect.top) * view.ratio;
    return { x: (px - view.x) / view.scale, y: (py - view.y) / view.scale };
  }

  resize();
  window.addEventListener('resize', resize);
  return { ctx, begin, toStage };
}
