import { RefObject, useEffect, useState } from "react";

/** True while the element is on screen. `margin` can make it true earlier, for loading. */
export default function useInView(ref: RefObject<Element | null>, margin = "0px", threshold = 0) {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: margin,
      threshold,
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, margin, threshold]);

  return inView;
}
