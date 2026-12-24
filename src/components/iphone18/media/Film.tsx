"use client";

import { ReactNode, useCallback, useEffect, useRef, useState } from "react";
import useInView from "./useInView";

type FilmProps = {
  name: string; // Files in /media/film: <name>.webp and the videos below
  mode: "intro" | "repeat"; // intro: <name>-intro once, then <name>-loop. repeat: <name> again and again
  className?: string;
  children?: ReactNode; // Labels, placed in percent of the picture
};

const FADE = 0.7; // Seconds the end and the start of a repeating film overlap
const STILL = 2; // Second of a repeating film that works best as a picture

/**
 * A rendered film that fills its chapter. It loads shortly before it is
 * needed, starts when it is on screen and never stands still after that.
 */
export default function Film({ name, mode, className = "", children }: FilmProps) {
  const box = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLVideoElement>(null);
  const second = useRef<HTMLVideoElement>(null);
  const near = useInView(box, "120% 0px");
  const playing = useInView(box, "0px", 0.45);
  const [showSecond, setShowSecond] = useState(false);
  const [started, setStarted] = useState(false);

  // Forget the progress once the chapter is far away, so the film opens again next time
  useEffect(() => {
    if (near) return;
    setStarted(false);
    setShowSecond(false);
  }, [near]);

  // One good picture from the film, for everybody who does not get to see it move
  const showStill = useCallback(() => {
    if (second.current && mode === "repeat") second.current.currentTime = STILL;
    setShowSecond(true);
  }, [mode]);

  useEffect(() => {
    if (!playing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) showStill();
    else setStarted(true);
  }, [playing, showStill]);

  useEffect(() => {
    const a = first.current;
    const b = second.current;
    if (!a || !b || !started) return;
    if (!playing) {
      a.pause();
      b.pause();
      return;
    }
    // Phones refuse to play while they save battery
    const play = (video: HTMLVideoElement) =>
      video.play().catch((error: DOMException) => {
        if (error.name === "NotAllowedError") showStill();
      });
    play(showSecond ? b : a);

    if (mode === "intro") {
      const swap = () => play(b).then(() => setShowSecond(true));
      a.addEventListener("ended", swap);
      return () => a.removeEventListener("ended", swap);
    }

    const active = showSecond ? b : a;
    const next = showSecond ? a : b;
    const check = () => {
      if (active.duration && active.currentTime > active.duration - FADE) {
        active.removeEventListener("timeupdate", check);
        next.currentTime = 0;
        play(next).then(() => setShowSecond(next === b));
      }
    };
    active.addEventListener("timeupdate", check);
    return () => active.removeEventListener("timeupdate", check);
  }, [started, playing, showSecond, showStill, mode, name]);

  const file = (part: string) => (near ? `/media/film/${name}${part}.mp4` : undefined);

  return (
    <div ref={box} className={`ip18-film ${className}`} data-started={started} data-mode={mode} data-settled={showSecond}>
      <div className="ip18-film-box">
        {/* eslint-disable-next-line @next/next/no-img-element -- already the right size, shown until the film runs */}
        {near && <img src={`/media/film/${name}.webp`} alt="" />}
        <video ref={second} key={`${name}-b`} src={file(mode === "intro" ? "-loop" : "")} muted playsInline loop={mode === "intro"} preload="auto" className={showSecond ? "" : "is-hidden"} />
        <video ref={first} key={`${name}-a`} src={file(mode === "intro" ? "-intro" : "")} muted playsInline preload="auto" className={showSecond || !started ? "is-hidden" : ""} />
        {children}
      </div>
    </div>
  );
}
