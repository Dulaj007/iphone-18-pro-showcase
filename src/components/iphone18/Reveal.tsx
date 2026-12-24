"use client";

import { ReactNode, useEffect, useRef, useState } from "react";

/** Lets its content rise into place when it is scrolled into view. Without JavaScript it is simply there. */
export default function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"plain" | "waiting" | "in">("plain");

  useEffect(() => {
    if (!box.current) return;
    setState("waiting");
    const observer = new IntersectionObserver(([entry]) => setState(entry.isIntersecting ? "in" : "waiting"), {
      rootMargin: "0px 0px -3% 0px",
      threshold: 0.12,
    });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={box} className={`ip18-reveal ${className}`} data-reveal={state} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}
