import { PointerEvent, RefObject, useRef } from "react";
import FinishPicker from "../FinishPicker";
import { Finish } from "../content";

type FinishSectionProps = {
  finish: Finish;
  onFinish: (finish: Finish) => void;
  spin: RefObject<{ angle: number; held: boolean }>;
};

const SPEED = 0.009; // Radians per dragged pixel
const KEYS: Record<string, number> = { ArrowLeft: -0.3, ArrowRight: 0.3 };

/** Turn the phone and choose a finish. The finish also changes the light of the whole page. */
export default function FinishSection({ finish, onFinish, spin }: FinishSectionProps) {
  const lastX = useRef<number | null>(null);

  const handleMove = (event: PointerEvent) => {
    if (lastX.current === null) return;
    spin.current.angle += (event.clientX - lastX.current) * SPEED;
    lastX.current = event.clientX;
  };
  const release = () => {
    lastX.current = null;
    spin.current.held = false;
  };

  return (
    <section id="finishes" className="ip18-chapter" aria-labelledby="finishes-title">
      <div className="ip18-pin ip18-center">
        <h2 id="finishes-title" key={finish.name}>{finish.label}</h2>
        <div
          className="ip18-drag"
          role="group"
          tabIndex={0}
          aria-label="Phone. Use the arrow keys to turn it."
          onKeyDown={(event) => {
            spin.current.angle += KEYS[event.key] ?? 0;
          }}
          onPointerDown={(event) => {
            lastX.current = event.clientX;
            spin.current.held = true;
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={handleMove}
          onPointerUp={release}
          onPointerCancel={release}
        />
        <div className="ip18-dock">
          <FinishPicker id="finish" value={finish.name} onChange={onFinish} />
          <span>Drag to turn</span>
        </div>
      </div>
    </section>
  );
}
