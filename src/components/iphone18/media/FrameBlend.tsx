"use client";

import { RefObject, useEffect, useRef } from "react";
import useInView from "./useInView";

type FrameBlendProps = {
  frames: string[]; // Pictures from the first to the last step
  value: RefObject<number>; // 0 to 1, may change on every frame
  width: number;
  height: number;
  className?: string;
  label: string;
};

/** Shows one picture of a series and blends into the next one, so few pictures give smooth steps. */
export default function FrameBlend({ frames, value, width, height, className, label }: FrameBlendProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const images = useRef<HTMLImageElement[]>([]);
  const near = useInView(canvas, "150% 0px");
  const visible = useInView(canvas);

  useEffect(() => {
    if (!near || images.current.length) return;
    images.current = frames.map((src) => {
      const image = new Image();
      image.src = src;
      return image;
    });
  }, [near, frames]);

  useEffect(() => {
    if (!visible) return;
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    let request = 0;
    let drawn = -1;
    const ready = (image?: HTMLImageElement) => Boolean(image?.complete && image.naturalWidth);
    const draw = () => {
      request = requestAnimationFrame(draw);
      const position = value.current * (frames.length - 1);
      if (Math.abs(position - drawn) < 0.004) return;
      const index = Math.min(Math.floor(position), frames.length - 1);
      const from = images.current[index];
      const to = images.current[Math.min(index + 1, frames.length - 1)];
      if (!ready(from) || !ready(to)) return;
      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = 1;
      ctx.drawImage(from, 0, 0, width, height);
      ctx.globalAlpha = position - index;
      if (ctx.globalAlpha > 0) ctx.drawImage(to, 0, 0, width, height);
      drawn = position;
    };
    draw();
    return () => cancelAnimationFrame(request);
  }, [visible, value, frames, width, height]);

  return <canvas ref={canvas} width={width} height={height} className={className} role="img" aria-label={label} />;
}
