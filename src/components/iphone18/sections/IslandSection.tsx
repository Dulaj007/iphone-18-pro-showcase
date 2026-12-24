import { activities, ActivityName } from "../content";
import Pinned from "./Pinned";

type IslandSectionProps = { shown: ActivityName[]; onToggle: (name: ActivityName) => void };

/** Switches Live Activities on and off in the Dynamic Island of the 3D phone. */
export default function IslandSection({ shown, onToggle }: IslandSectionProps) {
  return (
    <Pinned id="island" title="A smaller island that holds more.">
      <p>The Dynamic Island takes less of the screen and shows up to three Live Activities at once. Try it on the phone.</p>
      <div className="ip18-toggles">
        {activities.map(({ name, label }) => (
          <button key={name} type="button" aria-pressed={shown.includes(name)} onClick={() => onToggle(name)}>
            {label}
          </button>
        ))}
      </div>
    </Pinned>
  );
}
