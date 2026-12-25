"use client";

import { ReactNode, useContext, useEffect, useRef, useState } from "react";
import { ChapterOn } from "./Chapter";

/** Lets its content rise into place when its turn comes. Without JavaScript it is simply there. */
export default function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const on = useContext(ChapterOn);
  const [state, setState] = useState<"plain" | "waiting" | "in">("plain");

  useEffect(() => {
    if (on !== null) {
      setState(on ? "in" : "waiting");
      return;
    }
    if (!box.current) return;
    setState("waiting");
    const observer = new IntersectionObserver(([entry]) => setState(entry.isIntersecting ? "in" : "waiting"), {
      rootMargin: "0px 0px -3% 0px",
      threshold: 0.12,
    });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, [on]);

  return (
    <div ref={box} className={`ip18-reveal ${className}`} data-reveal={state} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}
