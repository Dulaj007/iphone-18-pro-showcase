import { ActivityName, Finish, FinishName, finishes, lenses } from "../content";

const W = 864;
const H = 1896;
export const SCREEN_RATIO = H / W;

export type ScreenState = {
  visible: boolean; // False while a film covers the phone, then nothing is drawn
  mode: "lock" | "viewfinder" | "charging";
  shown: ActivityName[];
  zoom: number; // Position in the list of lenses, 1.5 is halfway between the second and the third
};

type Ctx = CanvasRenderingContext2D;

const loadImage = (src: string) => {
  const image = new Image();
  image.src = src;
  return image;
};
const isReady = (image?: HTMLImageElement) => Boolean(image?.complete && image.naturalWidth);
const smooth = (t: number) => t * t * (3 - 2 * t);
/** 0 at the start of a period, 1 at its end */
const cycle = (time: number, seconds: number) => (time % seconds) / seconds;

function pill(ctx: Ctx, x: number, y: number, w: number, h: number, r = h / 2) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/**
 * Where the zoom photo is centered. All pictures zoom towards the same point (the
 * village), given as distance from the picture's center in parts of its width.
 */
const TARGET = { x: 0.1156, y: 0.0154 };

/** Paints the display of the phone: lock screen with Live Activities, camera or charging. */
export function createScreen() {
  const canvas = document.createElement("canvas");
  // Final size first, because a texture cannot grow after its first upload
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const frosted = document.createElement("canvas"); // Blurred wallpaper for the glass cards
  frosted.width = 54;
  frosted.height = 118;

  const wallpapers = new Map<FinishName, HTMLImageElement>();
  let photos: HTMLImageElement[] = [];
  let family = "";
  let preloaded = false;
  let frostedFor = "";
  let islandWidth = 170;
  const amount: Record<ActivityName, number> = { timer: 1, ride: 1, music: 1 }; // 1 is fully shown

  const wallpaper = (name: FinishName) => {
    if (!wallpapers.has(name)) wallpapers.set(name, loadImage(`/media/wallpaper/${name}.webp`));
    return wallpapers.get(name)!;
  };

  const write = (value: string, x: number, y: number, size: number, weight = 600, color = "#fff", align: CanvasTextAlign = "left") => {
    if (!family) family = getComputedStyle(document.querySelector(".ip18") ?? document.body).fontFamily;
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillText(value, x, y);
  };

  const drawWallpaper = (finish: Finish) => {
    const image = wallpaper(finish.name);
    ctx.fillStyle = finish.back;
    ctx.fillRect(0, 0, W, H);
    if (!isReady(image)) return;
    ctx.drawImage(image, 0, 0, W, H);
    if (frostedFor !== finish.name) {
      const small = frosted.getContext("2d")!;
      small.filter = "blur(3px)";
      small.drawImage(image, -4, -8, 62, 134);
      frostedFor = finish.name;
    }
  };

  /** Rounded card that looks like frosted glass over the wallpaper. */
  const card = (x: number, y: number, w: number, h: number, alpha: number) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    pill(ctx, x, y, w, h, 58);
    ctx.clip();
    ctx.drawImage(frosted, 0, 0, W, H);
    ctx.fillStyle = "rgba(255,255,255,.17)";
    ctx.fillRect(x, y, w, h);
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = alpha;
    const rim = ctx.createLinearGradient(0, y, 0, y + h);
    rim.addColorStop(0, "rgba(255,255,255,.65)");
    rim.addColorStop(0.35, "rgba(255,255,255,.12)");
    rim.addColorStop(1, "rgba(255,255,255,.3)");
    ctx.strokeStyle = rim;
    ctx.lineWidth = 2.5;
    pill(ctx, x, y, w, h, 58);
    ctx.stroke();
    ctx.restore();
  };

  /** Round timer, car or music bars. `r` is half the height of the glyph. */
  const glyph = (name: ActivityName, x: number, y: number, r: number, time: number) => {
    if (name === "timer") {
      ctx.lineCap = "round";
      ctx.lineWidth = r * 0.36;
      ctx.strokeStyle = "rgba(255,166,48,.28)";
      ctx.beginPath();
      ctx.arc(x, y, r * 0.82, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#ffa630";
      ctx.beginPath();
      ctx.arc(x, y, r * 0.82, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - cycle(time, 60)));
      ctx.stroke();
    } else if (name === "ride") {
      ctx.fillStyle = "#7fd4ff";
      pill(ctx, x - r, y - r * 0.2, r * 2, r * 0.72, r * 0.26);
      ctx.fill();
      pill(ctx, x - r * 0.6, y - r * 0.72, r * 1.2, r * 0.7, r * 0.26);
      ctx.fill();
      ctx.fillStyle = "#04121a";
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(x + side * r * 0.52, y + r * 0.52, r * 0.25, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = "#ff7d92";
      for (let i = 0; i < 5; i++) {
        const h = r * (0.5 + 1.3 * Math.abs(Math.sin(time * (2.1 + i * 0.37) + i * 1.7)));
        pill(ctx, x - r + i * r * 0.46, y - h / 2, r * 0.25, h, r * 0.12);
        ctx.fill();
      }
    }
  };

  const drawActivities = (time: number) => {
    let y = 640;
    const left = 300 - cycle(time, 300);
    const rows: { name: ActivityName; title: string; detail: string }[] = [
      { name: "timer", title: `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, "0")}`, detail: "Pasta" },
      { name: "ride", title: "Pickup in 4 min", detail: "White sedan, gate B" },
      { name: "music", title: "Glass Rivers", detail: "The Night Shift" },
    ];
    for (const { name, title, detail } of rows) {
      const shown = smooth(amount[name]);
      if (shown < 0.01) continue;
      const x = 48 + (1 - shown) * 60;
      card(x, y, W - 96 - (1 - shown) * 120, 178, shown);
      ctx.save();
      ctx.globalAlpha = shown;
      glyph(name, x + 92, y + 89, 40, time);
      write(title, x + 172, y + 66, 46, 650);
      write(detail, x + 172, y + 118, 34, 450, "rgba(255,255,255,.78)");
      if (name === "ride") {
        const w = 170;
        const bar = W - 48 - w - 44;
        ctx.fillStyle = "rgba(255,255,255,.25)";
        pill(ctx, bar, y + 84, w, 10);
        ctx.fill();
        ctx.fillStyle = "#7fd4ff";
        pill(ctx, bar, y + 84, w * (0.2 + 0.8 * cycle(time, 14)), 10);
        ctx.fill();
      }
      ctx.restore();
      y += 202 * shown;
    }
  };

  /** The Dynamic Island grows and shrinks with the number of Live Activities. */
  const drawIsland = (shown: ActivityName[], time: number, moving: boolean) => {
    const target = 170 + shown.length * 92;
    islandWidth = moving ? islandWidth + (target - islandWidth) * 0.22 : target;
    const left = W / 2 - islandWidth / 2;
    const y = 92;
    ctx.fillStyle = "#000";
    pill(ctx, left, y - 42, islandWidth, 84);
    ctx.fill();
    ctx.save();
    pill(ctx, left, y - 42, islandWidth, 84);
    ctx.clip();
    shown.forEach((name, i) => {
      const x = i === 0 ? left + 54 : left + islandWidth - 54 - (shown.length - 1 - i) * 82;
      ctx.save();
      ctx.globalAlpha = Math.min(1, amount[name] * 1.2);
      glyph(name, x, y, 24, time);
      ctx.restore();
    });
    ctx.restore();
  };

  const drawLock = (state: ScreenState, finish: Finish, time: number) => {
    drawWallpaper(finish);
    write("Friday, September 18", W / 2, 250, 44, 600, "rgba(255,255,255,.9)", "center");
    write("9:41", W / 2, 420, 262, 550, "rgba(255,255,255,.94)", "center");
    drawActivities(time);
    drawIsland(state.shown, time, true);
  };

  const drawCharging = (finish: Finish, time: number) => {
    drawWallpaper(finish);
    ctx.fillStyle = "rgba(0,0,0,.5)";
    ctx.fillRect(0, 0, W, H);

    // Fills to 50 percent, waits, and starts again
    const t = Math.min(1, cycle(time, 9) * 1.5);
    const level = 0.05 + 0.45 * (1 - (1 - t) ** 3);
    const x = 152;
    const y = 470;
    const w = W - 304;
    const h = 900;
    ctx.save();
    pill(ctx, x, y, w, h, 130);
    ctx.fillStyle = "rgba(255,255,255,.1)";
    ctx.fill();
    ctx.clip();
    for (const [shade, speed, lift] of [["rgba(76,224,132,.45)", 1.5, 16], ["#43d97c", 2.1, 0]] as const) {
      const top = y + h * (1 - level) - lift;
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.moveTo(x, y + h);
      for (let i = 0; i <= 40; i++) {
        const px = x + (w * i) / 40;
        ctx.lineTo(px, top + Math.sin(i * 0.24 + time * speed) * 15 + Math.sin(i * 0.11 - time * 1.3) * 11);
      }
      ctx.lineTo(x + w, y + h);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(255,255,255,.35)";
    for (let i = 0; i < 16; i++) {
      const rise = cycle(time * (0.6 + (i % 5) * 0.12) + i * 3.7, 6);
      const by = y + h - rise * h * level;
      ctx.beginPath();
      ctx.arc(x + 60 + ((i * 137) % (w - 120)) + Math.sin(time * 2 + i) * 8, by, 4 + (i % 4) * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    write(`${Math.round(level * 100)}%`, W / 2, y + 230, 196, 600, "#fff", "center");
    write("50% in around 15 minutes", W / 2, y + h + 110, 48, 500, "rgba(255,255,255,.86)", "center");
  };

  const drawViewfinder = (state: ScreenState, time: number) => {
    if (!photos.length) photos = lenses.map(({ mm }) => loadImage(`/media/zoom/${mm}.webp`));
    // Landscape: the top of the phone points to the left
    ctx.setTransform(0, 1, -1, 0, W, 0);
    ctx.fillStyle = "#0b0c0e";
    ctx.fillRect(0, 0, H, W);

    const level = Math.min(Math.floor(state.zoom), lenses.length - 1);
    const next = Math.min(level + 1, lenses.length - 1);
    const t = state.zoom - level;
    const mm = lenses[level].mm * (lenses[next].mm / lenses[level].mm) ** t;

    /** Draws one picture as it looks through a lens of `mm`. A little movement, as if held by hand. */
    const drawPhoto = (index: number, alpha: number) => {
      const image = photos[index];
      if (!isReady(image)) return;
      const scale = (mm / lenses[index].mm) * 1.02;
      const sway = 5 + state.zoom * 1.6;
      const x = H / 2 + H * TARGET.x * (1 - scale) + Math.sin(time * 0.7) * sway;
      const y = W / 2 + H * TARGET.y * (1 - scale) + Math.sin(time * 0.93 + 1) * sway * 0.6;
      ctx.globalAlpha = alpha;
      ctx.drawImage(image, x - (H * scale) / 2, y - (W * scale) / 2, H * scale, W * scale);
      ctx.globalAlpha = 1;
    };
    drawPhoto(level, 1);
    if (next !== level) drawPhoto(next, smooth(t));

    // Thirds, like the grid of the Camera app
    ctx.strokeStyle = "rgba(255,255,255,.2)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (const part of [1 / 3, 2 / 3]) {
      ctx.moveTo(H * part, 0);
      ctx.lineTo(H * part, W);
      ctx.moveTo(0, W * part);
      ctx.lineTo(H, W * part);
    }
    ctx.stroke();

    const factor = mm / 24 < 0.6 ? 0.5 : mm / 25;
    ctx.fillStyle = "rgba(0,0,0,.45)";
    pill(ctx, H / 2 - 84, W - 128, 168, 78);
    ctx.fill();
    write(`${factor < 1 ? factor.toFixed(1) : factor.toFixed(factor < 1.95 ? 1 : 0)}x`, H / 2, W - 88, 44, 650, "#ffd60a", "center");

    // Shutter button
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(H - 128, W / 2, 62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(H - 128, W / 2, 50, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#000";
    pill(ctx, 50, W / 2 - 85, 84, 170, 42);
    ctx.fill();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  };

  return {
    canvas,
    draw(state: ScreenState, finish: Finish, time: number) {
      (Object.keys(amount) as ActivityName[]).forEach((name) => {
        amount[name] += ((state.shown.includes(name) ? 1 : 0) - amount[name]) * 0.16;
      });
      if (state.mode === "viewfinder") drawViewfinder(state, time);
      else if (state.mode === "charging") drawCharging(finish, time);
      else drawLock(state, finish, time);
      if (!preloaded) {
        preloaded = true;
        finishes.forEach(({ name }) => wallpaper(name)); // Ready before the visitor picks one
      }
      if (state.mode !== "viewfinder") {
        if (state.mode === "charging") drawIsland([], time, false);
        ctx.fillStyle = "rgba(255,255,255,.85)";
        pill(ctx, W / 2 - 150, H - 40, 300, 10);
        ctx.fill();
      }
    },
  };
}
