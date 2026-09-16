import { useEffect, useRef } from "react";
import { chapters } from "../content";

/**
 * Reads how far the page is scrolled, measured in chapters.
 *
 * 2 means "chapter 2 is on screen", 2.5 means "halfway between 2 and 3".
 * Chapters taller than the screen hold their number while they are pinned.
 * The value lives in a ref, so scrolling never re-renders React.
 */
export default function useChapterPosition(onChange: () => void) {
  const position = useRef(0);

  useEffect(() => {
    const read = () => {
      const view = window.innerHeight;
      let value = 0;
      chapters.forEach((id, index) => {
        const rect = document.getElementById(id)?.getBoundingClientRect();
        if (!rect) return;
        // 0 when the chapter's end reaches the bottom of the screen, 1 when it has left
        const leaving = Math.min(Math.max((view - rect.bottom) / view, 0), 1);
        if (rect.top <= 1) value = index + leaving;
      });
      position.current = Math.min(value, chapters.length - 1);
      onChange();
    };

    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, [onChange]);

  return position;
}
