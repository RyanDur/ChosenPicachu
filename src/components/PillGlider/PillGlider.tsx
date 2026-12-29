import {useHydration} from '@components';
import {not} from '@ryandur/sand';
import './PillGlider.css';

export type Choice<T extends string> = {
  words: string;
  value: T;
};

type Props<T extends string> = {
  name: string;
  choices: readonly Choice<T>[];
  chosen: T;
  onChosen: (value: T) => void;
};

export const PillGlider = <T extends string>(
  {name, choices, chosen, onChosen}: Props<T>
) => {
  const hydrated = useHydration();
  return <section key={String(hydrated)}
    className="pills rounded-corners ringed hover-veiled choice-filled-before">
    {choices.map(({words, value}) =>
      <label key={value}
        className="pill rounded-corners reachable unfilled focus-haloed hover-inverse-ink choice-inverse-ink choice-filled-without-anchors">
        {words}
        <input type="radio"
          className="off-screen"
          name={name}
          value={value}
          checked={chosen === value}
          disabled={not(hydrated)}
          onChange={() => onChosen(value)}/>
      </label>)}
  </section>;
};
