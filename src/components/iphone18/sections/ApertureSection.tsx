"use client";

import { KeyboardEvent, PointerEvent, useEffect, useRef, useState } from "react";
import FrameBlend from "../media/FrameBlend";
import useInView from "../media/useInView";
import Reveal from "../Reveal";
import { apertures, NARROWEST, WIDEST } from "../content";

const number = (i: number) => String(i).padStart(2, "0");
const photos = Array.from({ length: 13 }, (_, i) => `/media/aperture/photo-${number(i)}.webp`);
const irises = Array.from({ length: 25 }, (_, i) => `/media/aperture/iris-${number(i)}.webp`);

// Stops grow by the same factor, so the ruler uses a logarithmic scale like a real lens
const toStop = (value: number) => WIDEST * (NARROWEST / WIDEST) ** value;
const toValue = (f: number) => Math.log(f / WIDEST) / Math.log(NARROWEST / WIDEST);

const RULER = 520; // Length of the ruler in pixels
const ticks = Array.from({ length: 41 }, (_, i) => i / 40);

/** A picture taken at any aperture. Drag the ruler and watch the blades and the background. */
export default function ApertureSection() {
  const section = useRef<HTMLElement>(null);
  const ruler = useRef<HTMLDivElement>(null);
  const value = useRef(0); // What is shown now, 0 is wide open
  const target = useRef(0);
  const touched = useRef(false);
  const grab = useRef<{ x: number; value: number } | null>(null);
  const [stop, setStop] = useState(WIDEST);
  const visible = useInView(section);

  useEffect(() => {
    if (!visible) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let request = 0;
    let start = 0;
    let last = 0;
    const step = (time: number) => {
      request = requestAnimationFrame(step);
      if (!start) start = last = time;
      // Until somebody takes over, the aperture breathes by itself
      if (!touched.current && !still) target.current = 0.5 - 0.5 * Math.cos((time - start) / 2100);
      value.current += (target.current - value.current) * (1 - Math.exp((last - time) / 110));
      last = time;
      ruler.current?.style.setProperty("--shift", `${-value.current * RULER}px`);
      setStop(Math.round(toStop(value.current) * 100) / 100);
    };
    request = requestAnimationFrame(step);
    return () => cancelAnimationFrame(request);
  }, [visible]);

  const moveTo = (next: number) => {
    touched.current = true;
    target.current = Math.min(1, Math.max(0, next));
  };

  const handleKey = (event: KeyboardEvent) => {
    const from = target.current;
    const next = {
      ArrowRight: from + 0.05, ArrowUp: from + 0.05, ArrowLeft: from - 0.05, ArrowDown: from - 0.05, Home: 0, End: 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    moveTo(next);
  };

  const handleMove = (event: PointerEvent) => {
    if (grab.current) moveTo(grab.current.value - (event.clientX - grab.current.x) / RULER);
  };

  const release = (event: PointerEvent) => {
    // A tap without dragging jumps to the tapped place on the ruler
    if (grab.current && Math.abs(event.clientX - grab.current.x) < 4) {
      const box = event.currentTarget.getBoundingClientRect();
      moveTo(value.current + (event.clientX - box.left - box.width / 2) / RULER);
    }
    grab.current = null;
  };

  const nearest = apertures.reduce((a, b) => (Math.abs(toValue(b.f) - toValue(stop)) < Math.abs(toValue(a.f) - toValue(stop)) ? b : a));

  return (
    <section ref={section} id="aperture" className="ip18-chapter" aria-labelledby="aperture-title">
      <div className="ip18-pin ip18-photo-pin" data-covers-stage>
        <FrameBlend frames={photos} value={value} width={1920} height={1080} className="ip18-photo" label="Chess pieces at night. The background gets sharper as the aperture closes." />
        <div className="ip18-copy ip18-copy-top">
          <Reveal><h2 id="aperture-title">Open it up. Close it down.</h2></Reveal>
        </div>
        <div className="ip18-lens-panel">
          <FrameBlend frames={irises} value={value} width={640} height={640} className="ip18-iris" label="Six aperture blades seen from the front" />
          <div className="ip18-lens-text">
            <output className="ip18-stop">ƒ/{stop.toFixed(stop < 1.6 ? 2 : 1)}</output>
            <p>
              <strong>{nearest.title}.</strong> {nearest.text}
            </p>
          </div>
          <div
            className="ip18-ruler"
            role="slider"
            tabIndex={0}
            aria-label="Aperture"
            aria-valuemin={WIDEST}
            aria-valuemax={NARROWEST}
            aria-valuenow={stop}
            aria-valuetext={`f ${stop}`}
            onKeyDown={handleKey}
            onPointerDown={(event) => {
              touched.current = true;
              grab.current = { x: event.clientX, value: value.current };
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={handleMove}
            onPointerUp={release}
            onPointerCancel={() => {
              grab.current = null;
            }}
          >
            <div ref={ruler} className="ip18-ruler-strip" style={{ width: RULER }}>
              {ticks.map((tick) => (
                <i key={tick} style={{ left: `${tick * 100}%` }} />
              ))}
              {apertures.map(({ f }) => (
                <b key={f} style={{ left: `${toValue(f) * 100}%` }}>{f}</b>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
