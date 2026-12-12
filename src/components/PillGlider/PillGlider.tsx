import {classes, useHydrated} from '@components';
import {not} from '@ryandur/sand';
import {useContext} from 'react';
import {LegendDrawn} from './LegendDrawn';
import './PillGlider.css';

export type Choice<T extends string> = {
  words: string;
  value: T;
};

type Props<T extends string> = {
  label: string;
  name: string;
  choices: readonly Choice<T>[];
  chosen: T;
  onChosen: (value: T) => void;
  wraps?: boolean;
  className?: string;
};

export const PillGlider = <T extends string>(
  {label, name, choices, chosen, onChosen, wraps = false, className}: Props<T>
) => {
  const hydrated = useHydrated();
  const legendDrawn = useContext(LegendDrawn);
  return <fieldset key={String(hydrated)}
    className={classes.of('pill-glider rounded-corners ringed hover-veiled choice-filled-before', wraps && 'wraps',
      className)}>
    <legend className={classes.of('pill-glider-legend caption uppercase', not(legendDrawn) && 'off-screen')}>
      {label}
    </legend>
    {choices.map(({words, value}) =>
      <label className="pill rounded-corners reachable unfilled focus-haloed hover-inverse-ink choice-inverse-ink choice-filled-without-anchors"
        key={value}>
        {words}
        <input type="radio"
          className="off-screen"
          name={name}
          value={value}
          checked={chosen === value}
          disabled={not(hydrated)}
          onChange={() => onChosen(value)}/>
      </label>)}
  </fieldset>;
};
