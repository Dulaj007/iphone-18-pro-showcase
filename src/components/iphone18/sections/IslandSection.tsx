import Reveal from "../Reveal";
import { activities, ActivityName } from "../content";

type IslandSectionProps = { shown: ActivityName[]; onToggle: (name: ActivityName) => void };

/** Switches Live Activities on and off on the display of the 3D phone. */
export default function IslandSection({ shown, onToggle }: IslandSectionProps) {
  return (
    <section id="island" className="ip18-chapter" aria-labelledby="island-title">
      <div className="ip18-pin">
        <div className="ip18-copy">
          <Reveal><h2 id="island-title">Smaller island. More going on.</h2></Reveal>
          <Reveal delay={100}>
            <p>
              The Dynamic Island covers less of the display and holds up to three Live Activities at the same time.
              Switch them and watch the phone.
            </p>
          </Reveal>
          <Reveal delay={200} className="ip18-toggles">
            {activities.map(({ name, label }) => (
              <button key={name} type="button" aria-pressed={shown.includes(name)} onClick={() => onToggle(name)}>
                <i aria-hidden="true" /> {label}
              </button>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
