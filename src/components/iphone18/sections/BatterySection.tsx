import { battery } from "../content";
import Pinned from "./Pinned";

/** Bars use a 48 hour scale, two full days. */
const DAY = 24;

export default function BatterySection() {
  return (
    <Pinned id="battery" title="Nearly two days of video.">
      <div className="ip18-battery">
        {battery.map(({ model, hours }) => (
          <div key={model}>
            <p>
              <strong>{model}</strong> <span>up to {hours} hours</span>
            </p>
            <div className="ip18-track">
              <i style={{ width: `${(hours / (2 * DAY)) * 100}%` }} />
            </div>
          </div>
        ))}
        <div className="ip18-scale" aria-hidden="true">
          <span>0 h</span>
          <span>24 h</span>
          <span>48 h</span>
        </div>
      </div>
      <p>A 60W or stronger adapter with Adjustable Voltage Supply charges it to 50 percent in around 15 minutes.</p>
      <p className="ip18-note">Video playback on eSIM-only models. Models with a SIM tray last two hours less.</p>
    </Pinned>
  );
}
