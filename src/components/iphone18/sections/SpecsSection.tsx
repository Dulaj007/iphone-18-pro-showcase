import { specs } from "../content";

export default function SpecsSection() {
  return (
    <section id="specs" className="ip18-specs" aria-labelledby="specs-title">
      <h2 id="specs-title">Pro or Pro Max</h2>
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
      <p className="ip18-note">U.S. prices. Battery figures are for eSIM-only models.</p>
      <a className="ip18-button" href="https://www.apple.com/iphone-18-pro/" target="_blank" rel="noopener noreferrer">
        See it at apple.com
      </a>
    </section>
  );
}
