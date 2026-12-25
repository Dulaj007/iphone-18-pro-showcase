"use client";

import { ReactNode, RefObject, useCallback, useContext, useEffect, useRef, useState } from "react";
import { ChapterOn } from "../Chapter";
import useInView from "./useInView";

type FilmProps = {
  name: string; // Files in /media/film: <name>-intro.mp4 once, then <name>-loop.mp4, and <name>.webp as the first picture
  className?: string;
  clock?: RefObject<number>; // Receives the seconds of the opening that have been shown
  children?: ReactNode; // Labels, placed in percent of the picture
};

const FADE = 900; // Milliseconds until a chapter that was left is out of sight

/**
 * A rendered film that fills its chapter. It loads shortly before it is
 * needed, opens when its chapter is on and never stands still after that.
 */
export default function Film({ name, className = "", clock, children }: FilmProps) {
  const box = useRef<HTMLDivElement>(null);
  const intro = useRef<HTMLVideoElement>(null);
  const loop = useRef<HTMLVideoElement>(null);
  const near = useInView(box, "120% 0px");
  const playing = useContext(ChapterOn) ?? false;
  const [settled, setSettled] = useState(false); // The opening is over

  // Back to the first picture once nobody sees it, so the film opens again next time
  useEffect(() => {
    if (playing) return;
    const timer = setTimeout(() => {
      setSettled(false);
      if (intro.current) intro.current.currentTime = 0;
      if (clock) clock.current = 0;
    }, FADE);
    return () => clearTimeout(timer);
  }, [playing, clock]);

  const play = useCallback((video: HTMLVideoElement | null) => {
    // Phones refuse to play while they save battery. The opened state is the better picture then.
    video?.play().catch((error: DOMException) => {
      if (error.name === "NotAllowedError") setSettled(true);
    });
  }, []);

  useEffect(() => {
    const a = intro.current;
    const b = loop.current;
    if (!a || !b || !near || !playing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setSettled(true);
      return;
    }
    play(settled ? b : a);
    return () => {
      a.pause();
      b.pause();
    };
  }, [near, playing, settled, play, name]);

  // The 3D phone follows the film, so it is in the right place when somebody scrolls back up
  useEffect(() => {
    if (!clock || !playing) return;
    let request = 0;
    const read = () => {
      request = requestAnimationFrame(read);
      clock.current = settled ? Infinity : intro.current?.currentTime ?? 0;
    };
    read();
    return () => cancelAnimationFrame(request);
  }, [clock, playing, settled]);

  const file = (part: string) => (near ? `/media/film/${name}${part}.mp4` : undefined);

  return (
    <div ref={box} className={`ip18-film ${className}`} data-settled={settled}>
      <div className="ip18-film-box">
        {/* eslint-disable-next-line @next/next/no-img-element -- already the right size, shown until the film runs */}
        {near && <img src={`/media/film/${name}.webp`} alt="" />}
        <video ref={loop} key={`${name}-b`} src={file("-loop")} muted playsInline loop preload="auto" className={settled ? "" : "is-hidden"} />
        <video ref={intro} key={`${name}-a`} src={file("-intro")} muted playsInline preload="auto" className={settled ? "is-hidden" : ""} onEnded={() => setSettled(true)} />
        {children}
      </div>
    </div>
  );
}
