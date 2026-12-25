import Chapter from "../Chapter";
import FinishPicker from "../FinishPicker";
import { Finish, storages } from "../content";

type HeroProps = { finish: Finish; onFinish: (finish: Finish) => void };

/** Opening screen. The title sits behind the 3D phone and parts when the phone flies through it. */
export default function Hero({ finish, onFinish }: HeroProps) {
  return (
    <Chapter
      id="hero"
      titleId="hero-title"
      className="ip18-hero"
      back={
        <>
          <i className="ip18-dusk" aria-hidden="true" />
          <h1 id="hero-title" className="ip18-giant" aria-label="iPhone 18 Pro">
            <span aria-hidden="true">18</span>
            <span aria-hidden="true">Pro</span>
          </h1>
        </>
      }
    >
      <div className="ip18-foot">
        <p>The first iPhone with a lens that opens and closes like an eye.</p>
        <div className="ip18-pick">
          <FinishPicker id="hero-finish" value={finish.name} onChange={onFinish} />
          <span>{finish.label}</span>
        </div>
        <p className="ip18-foot-end">
          From ${storages[0].price.toLocaleString("en-US")} <a href="#buy">See pricing</a>
        </p>
      </div>
    </Chapter>
  );
}
