import { CSSProperties } from "react";
import Reveal from "../Reveal";
import { battery } from "../content";

const TWO_DAYS = 48;

/** Hours as large glass numbers, filled as far as they reach into two full days. */
export default function BatterySection() {
  return (
    <section id="battery" className="ip18-chapter" aria-labelledby="battery-title">
      <div className="ip18-pin">
        <div className="ip18-copy">
          <Reveal><h2 id="battery-title">Nearly two days of video.</h2></Reveal>
          <div className="ip18-battery">
            {battery.map(({ model, hours }, i) => (
              <Reveal key={model} delay={120 + i * 120}>
                <p className="ip18-hours" style={{ "--fill": `${(hours / TWO_DAYS) * 100}%` } as CSSProperties}>
                  <b>{hours}</b>
                  <span>
                    <strong>hours</strong>
                    {model}
                  </span>
                </p>
              </Reveal>
            ))}
          </div>
          <Reveal delay={360}>
            <p>
              Fast when it counts, too: with a 60W adapter that supports Adjustable Voltage Supply it reaches 50 percent
              in around 15 minutes.
            </p>
            <p className="ip18-note">Video playback on eSIM-only models. Models with a SIM tray last two hours less.</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
