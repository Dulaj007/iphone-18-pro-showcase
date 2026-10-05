import { chipFacts } from "../content";
import Pinned from "./Pinned";

export default function ChipSection() {
  return (
    <Pinned id="chip" title="A20 Pro runs cooler, so it runs longer.">
      <p>
        The memory now sits beside the silicon instead of on top of it. The vapor chamber touches the chip
        directly, for up to 40 percent better sustained performance.
      </p>
      <dl className="ip18-facts">
        {chipFacts.map(({ value, text }) => (
          <div key={text}>
            <dt>{value}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
    </Pinned>
  );
}
