import DepthPhoto from "../DepthPhoto";
import { apertures } from "../content";
import Pinned from "./Pinned";

type ApertureSectionProps = { value: number; onChange: (f: number) => void };

/** Lets the visitor open and close the aperture and see the result in a photo. */
export default function ApertureSection({ value, onChange }: ApertureSectionProps) {
  const selected = apertures.find(({ f }) => f === value) ?? apertures[0];

  return (
    <Pinned id="aperture" title="Open it up. Close it down.">
      <DepthPhoto f={value} />
      <fieldset className="ip18-stops">
        <legend className="ip18-sr">Aperture</legend>
        {apertures.map(({ f }) => (
          <label key={f}>
            <input type="radio" name="aperture" checked={f === value} onChange={() => onChange(f)} />
            <span>ƒ/{f}</span>
          </label>
        ))}
      </fieldset>
      <p aria-live="polite">
        <strong>{selected.title}.</strong> {selected.text}
      </p>
    </Pinned>
  );
}
