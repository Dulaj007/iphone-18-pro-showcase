import { PointerEvent, RefObject, useRef, useState } from "react";
import FinishPicker from "../FinishPicker";
import { Finish } from "../content";

type FinishSectionProps = {
  finish: Finish;
  onFinish: (finish: Finish) => void;
  spin: RefObject<number>;
  onSpin: () => void; // Tells the 3D stage to render the new rotation
};

/** Turn the phone and choose a finish. The finish also recolours the whole page. */
export default function FinishSection({ finish, onFinish, spin, onSpin }: FinishSectionProps) {
  const lastX = useRef<number | null>(null);
  const [degrees, setDegrees] = useState(0);

  const turnTo = (value: number) => {
    const wrapped = ((((value + 180) % 360) + 360) % 360) - 180; // Slider range
    spin.current = (value * Math.PI) / 180;
    setDegrees(Math.round(wrapped));
    onSpin();
  };

  const handleMove = (event: PointerEvent) => {
    if (lastX.current === null) return;
    turnTo((spin.current * 180) / Math.PI + (event.clientX - lastX.current) * 0.5);
    lastX.current = event.clientX;
  };
  const stop = () => {
    lastX.current = null;
  };

  return (
    <section id="finishes" className="ip18-chapter" aria-labelledby="finishes-title">
      <div className="ip18-pin ip18-center">
        <h2 id="finishes-title">{finish.label}</h2>
        <div
          className="ip18-drag"
          onPointerDown={(event) => {
            lastX.current = event.clientX;
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={handleMove}
          onPointerUp={stop}
          onPointerCancel={stop}
        />
        <div className="ip18-dock">
          <FinishPicker id="finish" value={finish.name} onChange={onFinish} />
          <label className="ip18-turn">
            Turn
            <input
              type="range" min={-180} max={180} value={degrees}
              onChange={(event) => turnTo(Number(event.target.value))}
            />
          </label>
        </div>
      </div>
    </section>
  );
}
