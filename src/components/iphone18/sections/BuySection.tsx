"use client";

import { useState } from "react";
import FinishPicker from "../FinishPicker";
import Reveal from "../Reveal";
import { Finish, ModelName, models, storages } from "../content";

type BuySectionProps = {
  finish: Finish;
  onFinish: (finish: Finish) => void;
  model: ModelName;
  onModel: (model: ModelName) => void;
};

const dollars = (value: number) => `$${value.toLocaleString("en-US")}`;

/** Pick size, finish and storage and see the price. The 3D phone follows the choice. */
export default function BuySection({ finish, onFinish, model, onModel }: BuySectionProps) {
  const [storage, setStorage] = useState(storages[0]);
  const chosen = models.find(({ name }) => name === model) ?? models[0];
  const price = storage.price + chosen.extra;

  return (
    <section id="buy" className="ip18-chapter ip18-chapter-short" aria-labelledby="buy-title">
      <div className="ip18-pin ip18-buy-pin">
        <div className="ip18-buy">
          <Reveal><h2 id="buy-title">Make it yours.</h2></Reveal>

          <fieldset className="ip18-options">
            <legend>Size</legend>
            {models.map(({ name, label, size, extra }) => (
              <label key={name}>
                <input type="radio" name="model" checked={name === model} onChange={() => onModel(name)} />
                <span>
                  <strong>{label}</strong>
                  <small>{size}</small>
                  <em>From {dollars(storages[0].price + extra)}</em>
                </span>
              </label>
            ))}
          </fieldset>

          <div className="ip18-buy-finish">
            <span>
              Finish <strong>{finish.label}</strong>
            </span>
            <FinishPicker id="buy-finish" value={finish.name} onChange={onFinish} />
          </div>

          <fieldset className="ip18-options ip18-options-four">
            <legend>Storage</legend>
            {storages.map((item) => (
              <label key={item.label}>
                <input type="radio" name="storage" checked={item === storage} onChange={() => setStorage(item)} />
                <span>
                  <strong>{item.label}</strong>
                  <em>{dollars(item.price + chosen.extra)}</em>
                </span>
              </label>
            ))}
          </fieldset>

          <div className="ip18-total">
            <p aria-live="polite">
              <b key={price}>{dollars(price)}</b>
              <span>{chosen.label}, {storage.label}, {finish.label}</span>
            </p>
            <a className="ip18-button" href="https://www.apple.com/shop/buy-iphone/iphone-18-pro" target="_blank" rel="noopener noreferrer">
              Buy at Apple
            </a>
          </div>
          <p className="ip18-note">U.S. launch prices before tax and trade-in. This page does not sell anything.</p>
        </div>
      </div>
    </section>
  );
}
