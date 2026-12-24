import Reveal from "../Reveal";
import { specs } from "../content";

export default function SpecsSection() {
  return (
    <section id="specs" className="ip18-specs" aria-labelledby="specs-title">
      <Reveal><h2 id="specs-title">Side by side.</h2></Reveal>
      <table>
        <thead>
          <tr>
            <td />
            <th scope="col">iPhone 18 Pro</th>
            <th scope="col">iPhone 18 Pro Max</th>
          </tr>
        </thead>
        <tbody>
          {specs.map(({ label, pro, max }) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              <td>{pro}</td>
              <td>{max}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="ip18-note">Battery figures are for eSIM-only models.</p>
    </section>
  );
}
