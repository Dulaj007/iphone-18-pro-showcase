import FinishPicker from "../FinishPicker";
import { Finish, storages } from "../content";

type HeroProps = { finish: Finish; onFinish: (finish: Finish) => void };

/** Opening screen. The title sits behind the 3D phone, everything else in front. */
export default function Hero({ finish, onFinish }: HeroProps) {
  return (
    <section id="hero" className="ip18-hero">
      <h1 aria-label="iPhone 18 Pro">
        <span aria-hidden="true">18</span>
        <span aria-hidden="true">Pro</span>
      </h1>
      <div className="ip18-hero-foot">
        <p>The first iPhone with a lens that opens and closes like an eye.</p>
        <div className="ip18-hero-pick">
          <FinishPicker id="hero-finish" value={finish.name} onChange={onFinish} />
          <span>{finish.label}</span>
        </div>
        <p className="ip18-hero-price">
          From ${storages[0].price.toLocaleString("en-US")} <a href="#buy">See pricing</a>
        </p>
      </div>
    </section>
  );
}
