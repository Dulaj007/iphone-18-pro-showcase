import { Finish, FinishName, finishes } from "./content";

type FinishPickerProps = {
  id: string; // Keeps the radio groups of the two pickers apart
  value: FinishName;
  onChange: (finish: Finish) => void;
};

/** Colour swatches. Radio inputs give arrow keys and screen reader support for free. */
export default function FinishPicker({ id, value, onChange }: FinishPickerProps) {
  return (
    <fieldset className="ip18-finishes">
      <legend className="ip18-sr">Finish</legend>
      {finishes.map((finish) => (
        <label key={finish.name} title={finish.label}>
          <input
            type="radio"
            name={id}
            value={finish.name}
            checked={finish.name === value}
            onChange={() => onChange(finish)}
          />
          <span className="ip18-swatch" style={{ background: finish.swatch }} />
          <span className="ip18-sr">{finish.label}</span>
        </label>
      ))}
    </fieldset>
  );
}
