import Chapter from "../Chapter";
import Film from "../media/Film";
import Reveal from "../Reveal";
import { chipFacts } from "../content";

/** The vapor chamber lifts off and the package opens down to the silicon. */
export default function ChipSection() {
  return (
    <Chapter id="chip" titleId="chip-title">
        <Film name="chip" className="ip18-film-right" />
        <div className="ip18-copy">
          <Reveal><h2 id="chip-title">Runs cooler. Runs longer.</h2></Reveal>
          <Reveal delay={100}>
            <p>
              On A20 Pro the memory sits beside the silicon instead of on top of it. The vapor chamber touches the chip
              directly, for up to 40 percent better sustained performance.
            </p>
          </Reveal>
          <Reveal delay={200}>
            <dl className="ip18-facts">
              {chipFacts.map(({ value, text }) => (
                <div key={value}>
                  <dt>{value}</dt>
                  <dd>{text}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
    </Chapter>
  );
}
