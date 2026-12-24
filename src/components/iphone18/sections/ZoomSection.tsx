"use client";

import { RefObject, useEffect, useRef, useState } from "react";
import useInView from "../media/useInView";
import Reveal from "../Reveal";
import { lenses } from "../content";

const HOLD = 2600; // Milliseconds each lens is shown before the next one follows

/** Zooms through all five focal lengths on the display of the 3D phone. */
export default function ZoomSection({ zoom }: { zoom: RefObject<number> }) {
  const section = useRef<HTMLElement>(null);
  const [lens, setLens] = useState(1);
  const [touched, setTouched] = useState(false);
  const visible = useInView(section, "0px", 0.35);

  // Glide to the chosen lens
  useEffect(() => {
    if (!visible) return;
    let request = 0;
    let last = performance.now();
    const step = (time: number) => {
      const gap = lens - zoom.current;
      zoom.current += Math.abs(gap) < 0.001 ? gap : gap * (1 - Math.exp((last - time) / 290));
      last = time;
      request = requestAnimationFrame(step);
    };
    request = requestAnimationFrame(step);
    return () => cancelAnimationFrame(request);
  }, [lens, visible, zoom]);

  // Walk through the lenses until somebody picks one
  useEffect(() => {
    if (touched || !visible || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setLens((now) => (now + 1) % lenses.length), HOLD);
    return () => clearInterval(timer);
  }, [touched, visible]);

  const { name, mm, detail } = lenses[lens];

  return (
    <section ref={section} id="zoom" className="ip18-chapter" aria-labelledby="zoom-title">
      <div className="ip18-pin ip18-zoom-pin">
        <Reveal><h2 id="zoom-title">From the valley to the church tower.</h2></Reveal>
        <div className="ip18-zoom-dock">
          <div className="ip18-pills" role="group" aria-label="Zoom">
            {lenses.map(({ zoom: label }, i) => (
              <button
                key={label}
                type="button"
                aria-pressed={i === lens}
                onClick={() => {
                  setTouched(true);
                  setLens(i);
                }}
              >
                {label}
                <span>x</span>
              </button>
            ))}
          </div>
          <p>
            <strong>{name}</strong> {mm} mm. {detail}
          </p>
        </div>
      </div>
    </section>
  );
}
