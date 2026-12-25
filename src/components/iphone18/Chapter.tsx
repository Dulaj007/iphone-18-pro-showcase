"use client";

import { createContext, CSSProperties, ReactNode, useContext } from "react";
import { Chapter as ChapterName, chapters, plan } from "./content";

export const CurrentChapter = createContext<ChapterName>("hero");

/** Tells the content of a chapter that appears in place whether it is on. Null: watch the scroll position instead. */
export const ChapterOn = createContext<boolean | null>(null);

type ChapterProps = {
  id: ChapterName;
  titleId: string;
  last?: ChapterName; // For a scene that covers several chapters: the last one of them
  back?: ReactNode; // Lies behind the 3D phone
  className?: string;
  children: ReactNode; // Lies in front of it
};

const nameAt = (index: number) => chapters[Math.min(index, chapters.length - 1)];

/** A scene that stands still while the page scrolls. How long, and how it comes and goes, is set in `plan`. */
export default function Chapter({ id, titleId, last = id, back, className = "", children }: ChapterProps) {
  const now = chapters.indexOf(useContext(CurrentChapter));
  const first = chapters.indexOf(id);
  const end = chapters.indexOf(last);
  const state = now < first ? "before" : now > end ? "after" : "on";

  const enter = plan[id].blend ?? 0;
  const next = plan[nameAt(end + 1)];
  // Chapters inside of a scene get a mark at the scroll position where they begin
  const marks: { name: ChapterName; at: number; enter: number }[] = [];
  let screens = enter + plan[id].stay;
  for (const name of chapters.slice(first + 1, end + 1)) {
    marks.push({ name, at: screens, enter: plan[name].blend ?? 0 });
    screens += (plan[name].blend ?? 0) + plan[name].stay;
  }
  screens += 1 + (next.blend ?? 0);

  return (
    <section
      id={id}
      className={`ip18-chapter ${className}`}
      aria-labelledby={titleId}
      data-state={state}
      data-enter={enter ? "blend" : "slide"}
      data-leave={!next.blend ? "slide" : next.covers ? "covered" : "blend"}
      style={{ "--enter": enter, "--screens": screens } as CSSProperties}
      onFocus={(event) => {
        // Reached with the keyboard while it is still invisible
        if (state !== "on" && enter) event.currentTarget.scrollIntoView();
      }}
    >
      <ChapterOn value={enter ? state === "on" : null}>
        {back && <div className="ip18-pin ip18-pin-back">{back}</div>}
        <div className="ip18-pin">{children}</div>
        {marks.map((mark) => (
          <span key={mark.name} id={mark.name} className="ip18-mark" style={{ "--at": mark.at, "--enter": mark.enter } as CSSProperties} />
        ))}
      </ChapterOn>
    </section>
  );
}
