import Film from "../media/Film";
import Reveal from "../Reveal";
import { Finish } from "../content";

/** The phone hits the water in slow motion. */
export default function WaterSection({ finish }: { finish: Finish }) {
  return (
    <section id="water" className="ip18-chapter" aria-labelledby="water-title">
      <div className="ip18-pin ip18-water-pin" data-covers-stage>
        <Film name={`water-${finish.name}`} mode="repeat" />
        <Reveal><h2 id="water-title">Go on, drop it.</h2></Reveal>
        <Reveal delay={150} className="ip18-water-foot">
          <p>
            <strong>IP68</strong> Rated for 6 meters of water, for up to 30 minutes.
          </p>
          <p className="ip18-note">
            Tested in a laboratory. Resistance is not permanent, and liquid damage is not covered by the warranty.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
