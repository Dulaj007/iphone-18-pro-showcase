import { CSSProperties } from "react";
import Film from "../media/Film";
import Reveal from "../Reveal";
import { Finish } from "../content";

/** Names of the parts, placed where they float at the end of the opening move. */
const parts = [
  { label: "Sapphire crystal cover", x: 8, y: 41, line: 9 },
  { label: "Coated front element", x: 20.6, y: 41, line: 17 },
  { label: "Six-blade aperture", x: 34.6, y: 34.5, line: 15 },
];

/** The Main camera rises out of the phone and comes apart. */
export default function CameraSection({ finish }: { finish: Finish }) {
  return (
    <section id="camera" className="ip18-chapter" aria-labelledby="camera-title">
      <div className="ip18-pin" data-covers-stage>
        <Film name={`camera-${finish.name}`} mode="intro">
          {parts.map(({ label, x, y, line }, i) => (
            <span
              key={label}
              className="ip18-part"
              style={{ left: `${x}%`, bottom: `${100 - y}%`, "--line": `${line}cqh`, transitionDelay: `${i * 140}ms` } as CSSProperties}
            >
              {label}
            </span>
          ))}
        </Film>
        <div className="ip18-copy ip18-copy-low">
          <Reveal><h2 id="camera-title">There is a machine in there.</h2></Reveal>
          <Reveal delay={120}>
            <p>
              For the first time, six blades sit inside the Main camera of an iPhone. They open to ƒ/1.48 when it is
              dark and close to ƒ/4.0 when everything should be sharp.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
