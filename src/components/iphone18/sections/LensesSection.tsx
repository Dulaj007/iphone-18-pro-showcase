import { lenses } from "../content";
import Pinned from "./Pinned";

/** The five focal lengths. The bar shows the field of view: longer lens, narrower view. */
export default function LensesSection() {
  return (
    <Pinned id="lenses" title="Three cameras, five focal lengths.">
      <ul className="ip18-lenses">
        {lenses.map(({ mm, zoom, name, detail }) => {
          // Horizontal angle of view on a 36 mm wide frame, relative to the widest lens
          const angle = Math.atan(18 / mm) / Math.atan(18 / lenses[0].mm);
          return (
            <li key={mm}>
              <b>{zoom}</b>
              <div>
                <strong>{name}</strong> <span>{mm} mm. {detail}</span>
                <i style={{ width: `${angle * 100}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
      <p className="ip18-note">Bars compare how wide each lens sees.</p>
    </Pinned>
  );
}
