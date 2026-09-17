import { ActivityName, Finish } from "../content";

const W = 720;
const H = 1580;

/** The canvas gets its final size first, because a texture cannot grow after its first upload. */
export function createScreenCanvas() {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  return canvas;
}

export type ScreenMode = "wallpaper" | "battery";

/** Wallpaper: folded ribbons with a bright edge, tinted by the finish. */
function drawWallpaper(ctx: CanvasRenderingContext2D, finish: Finish) {
  ctx.fillStyle = finish.screen;
  ctx.fillRect(0, 0, W, H);

  // Each ribbon covers the lower part of the previous one
  for (let i = 0; i < 7; i++) {
    const y = -120 + i * 250;
    const flip = i % 2 ? -1 : 1;
    const ribbon = new Path2D();
    ribbon.moveTo(-20, y + 130 * flip);
    ribbon.bezierCurveTo(W * 0.35, y - 190 * flip, W * 0.6, y + 260 * flip, W + 20, y - 60 * flip);
    const edge = new Path2D(ribbon);
    ribbon.lineTo(W + 20, H);
    ribbon.lineTo(-20, H);
    ribbon.closePath();

    const shade = ctx.createLinearGradient(0, y - 100, W * 0.4, y + 420);
    shade.addColorStop(0, finish.glow);
    shade.addColorStop(0.14, finish.body);
    shade.addColorStop(1, finish.screen);
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,.55)";
    ctx.shadowBlur = 70;
    ctx.fillStyle = shade;
    ctx.fill(ribbon);
    ctx.restore();

    ctx.strokeStyle = finish.glow;
    ctx.lineWidth = 3;
    ctx.stroke(edge);
  }
}

function text(
  ctx: CanvasRenderingContext2D, value: string, x: number, y: number,
  font: string, color = "#fff", align: CanvasTextAlign = "center"
) {
  ctx.font = `${font} "Hanken Grotesk", system-ui, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(value, x, y);
}

/** Small round glyph for one Live Activity. */
function drawActivity(ctx: CanvasRenderingContext2D, name: ActivityName, x: number, y: number) {
  if (name === "timer") {
    ctx.strokeStyle = "#5b3a12";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(x, y, 21, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#ffa630";
    ctx.beginPath();
    ctx.arc(x, y, 21, -Math.PI / 2, Math.PI * 0.8);
    ctx.stroke();
  } else if (name === "ride") {
    ctx.fillStyle = "#7fd4ff";
    ctx.beginPath();
    ctx.roundRect(x - 24, y - 5, 48, 17, 6);
    ctx.roundRect(x - 14, y - 18, 28, 15, 6);
    ctx.fill();
    ctx.fillStyle = "#000";
    ctx.beginPath();
    ctx.arc(x - 12, y + 12, 6, 0, Math.PI * 2);
    ctx.arc(x + 12, y + 12, 6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = "#ff7d92";
    [18, 38, 26, 44, 20].forEach((h, i) => {
      ctx.beginPath();
      ctx.roundRect(x - 25 + i * 11, y - h / 2, 6, h, 3);
      ctx.fill();
    });
  }
}

/** The Dynamic Island grows with the number of Live Activities it shows. */
function drawIsland(ctx: CanvasRenderingContext2D, shown: ActivityName[]) {
  const width = 150 + shown.length * 84;
  const left = W / 2 - width / 2;
  const y = 82;
  ctx.fillStyle = "#000";
  ctx.beginPath();
  ctx.roundRect(left, y - 34, width, 68, 34);
  ctx.fill();

  shown.forEach((name, i) => {
    // First one on the left, the others on the right of the camera
    const x = i === 0 ? left + 44 : left + width - 44 - (shown.length - 1 - i) * 74;
    drawActivity(ctx, name, x, y);
  });
}

/** Draws the phone screen on a canvas that is used as a 3D texture. */
export function drawScreen(
  canvas: HTMLCanvasElement, finish: Finish, mode: ScreenMode, shown: ActivityName[]
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  drawWallpaper(ctx, finish);
  if (mode === "battery") {
    ctx.fillStyle = "rgba(0,0,0,.45)";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#59e07f";
    ctx.beginPath();
    ctx.roundRect(110, 500, 500, 230, 64);
    ctx.fill();
    text(ctx, "100", W / 2, 622, "700 170px", "#05230e");
    text(ctx, "Charged", W / 2, 810, "600 58px");
    text(ctx, "50% in around 15 minutes", W / 2, 885, "500 42px", "rgba(255,255,255,.8)");
  } else {
    text(ctx, "Friday, September 18", W / 2, 235, "600 40px", "rgba(255,255,255,.92)");
    text(ctx, "9:41", W / 2, 370, "600 220px", "rgba(255,255,255,.95)");
  }
  drawIsland(ctx, shown);

  ctx.fillStyle = "rgba(255,255,255,.85)";
  ctx.beginPath();
  ctx.roundRect(W / 2 - 125, H - 34, 250, 9, 5);
  ctx.fill();
}
