import { useEffect, useRef, useState } from "react";
import { Chapter, chapters, plan } from "./content";

const ARRIVED = 0.97; // The film of the camera only takes over once the 3D phone is in its place

/**
 * Reads how far the page is scrolled, measured in chapters.
 *
 * 2 means "chapter 2 is on screen", 2.5 means "halfway between 2 and 3".
 * The exact position lives in a ref, so scrolling never re-renders React. Only the
 * name of the chapter is state, it changes a few times on the way down.
 */
export default function useChapters() {
  const position = useRef(0);
  const [chapter, setChapter] = useState<Chapter>("hero");

  useEffect(() => {
    const elements = chapters.map((id) => document.getElementById(id));
    const read = () => {
      const view = window.innerHeight;
      let value = 0;
      chapters.forEach((id, index) => {
        const top = elements[index]?.getBoundingClientRect().top;
        if (!index || top === undefined) return;
        const { blend } = plan[id];
        // Chapters that appear in place are on top of the screen all the time while they do
        const arrived = blend ? -top / (blend * view) : 1 - top / view;
        value += Math.min(Math.max(arrived, 0), 1);
      });
      position.current = value;
      setChapter(chapters[value < 1 ? Number(value > ARRIVED) : Math.round(value)]);

      // Titles move along with the scroll position
      elements.forEach((element, index) => element?.style.setProperty("--gone", String(Math.min(Math.max(value - index, 0), 1))));
    };

    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, []);

  return { position, chapter };
}
