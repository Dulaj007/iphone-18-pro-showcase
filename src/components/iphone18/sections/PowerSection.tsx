import { CSSProperties, PointerEvent, RefObject, useRef } from "react";
import Chapter from "../Chapter";
import FinishPicker from "../FinishPicker";
import Reveal from "../Reveal";
import { battery, Finish } from "../content";

type PowerSectionProps = {
  finish: Finish;
  onFinish: (finish: Finish) => void;
  spin: RefObject<{ angle: number; held: boolean }>;
};

const TWO_DAYS = 48;
const SPEED = 0.009; // Radians per dragged pixel
const KEYS: Record<string, number> = { ArrowLeft: -0.3, ArrowRight: 0.3 };

/**
 * Battery and finishes, one scene around the same 3D phone. It charges between two numbers that are
 * filled as far as they reach into two days. Then it turns around, the numbers run dry, and the name
 * of the finish fills up in their place. The phone can be turned and painted all the time.
 */
export default function PowerSection({ finish, onFinish, spin }: PowerSectionProps) {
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
    <Chapter
      id="battery"
      last="finishes"
      titleId="battery-title"
      className="ip18-power"
      back={
        <>
          <i className="ip18-charge" aria-hidden="true" />
          <div className="ip18-giant ip18-hours">
            {battery.map(({ model, hours }) => (
              <p key={model} style={{ "--fill": hours / TWO_DAYS } as CSSProperties}>
                <b>{hours}</b>
                <span>
                  <strong>hours</strong> {model}
                </span>
              </p>
            ))}
          </div>
          <div className="ip18-name">
            <h2 id="finishes-title" key={finish.name}>{finish.label}</h2>
          </div>
        </>
      }
    >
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
      <div className="ip18-foot">
        <Reveal className="ip18-hours-text"><h2 id="battery-title">Nearly two days of video.</h2></Reveal>
        <Reveal delay={120} className="ip18-pick">
          <FinishPicker id="finish" value={finish.name} onChange={onFinish} />
          <span>Drag to turn</span>
        </Reveal>
        <Reveal delay={240} className="ip18-hours-text ip18-foot-end">
          <p>
            Fast when it counts, too: with a 60W adapter that supports Adjustable Voltage Supply it reaches 50 percent
            in around 15 minutes.
          </p>
          <p className="ip18-note">Video playback on eSIM-only models. Models with a SIM tray last two hours less.</p>
        </Reveal>
      </div>
    </Chapter>
  );
}
