import { ReactNode } from "react";
import { Chapter } from "../content";

type PinnedProps = { id: Chapter; title: string; children: ReactNode; className?: string };

/**
 * A chapter that stays on screen for a while, so there is time to read and to
 * use its controls. The 3D object takes the free half of the screen.
 */
export default function Pinned({ id, title, children, className = "" }: PinnedProps) {
  return (
    <section id={id} className="ip18-chapter" aria-labelledby={`${id}-title`}>
      <div className={`ip18-pin ${className}`}>
        <div className="ip18-copy">
          <h2 id={`${id}-title`}>{title}</h2>
          {children}
        </div>
      </div>
    </section>
  );
}
