import FinishPicker from "../FinishPicker";
import { Finish } from "../content";

type HeroProps = { finish: Finish; onFinish: (finish: Finish) => void };

/** Opening screen. The title sits behind the 3D phone, everything else in front. */
export default function Hero({ finish, onFinish }: HeroProps) {
  return (
    <section id="hero" className="ip18-hero">
      <h1>
        <span>iPhone</span> <span>18 Pro</span>
      </h1>
      <div className="ip18-hero-foot">
        <p>The first iPhone with a variable aperture. Six blades decide how much light gets in.</p>
        <div className="ip18-row">
          <FinishPicker id="hero-finish" value={finish.name} onChange={onFinish} />
          <strong>{finish.label}</strong>
        </div>
      </div>
    </section>
  );
}
