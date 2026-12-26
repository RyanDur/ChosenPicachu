import {classes, useHydrated} from '@components';
import {not} from '@ryandur/sand';
import {useContext} from 'react';
import {LegendLook} from './LegendLook';
import './PillGlider.css';

export type Pills = 'word-sized' | 'equal';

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
  pills?: Pills;
  disabled?: boolean;
  className?: string;
};

export const PillGlider = <T extends string>(
  {label, name, choices, chosen, onChosen, pills = 'word-sized', disabled = false, className}: Props<T>
) => {
  const hydrated = useHydrated();
  const legendLook = useContext(LegendLook);
  const isEqual = pills === 'equal';
  const equalCounts = {
    '--characters-in-the-longest-choice': Math.max(0, ...choices.map(({words}) => words.length)),
    '--pill-count': choices.length
  };
  return <fieldset key={String(hydrated)} disabled={disabled}
    className={classes.of(
      'pill-glider rounded-corners ringed hover-veiled choice-filled-before', isEqual && 'equal-pills', className
    )}
    style={isEqual ? equalCounts : undefined}>
    <legend className={classes.of('pill-glider-legend', legendLook)}>{label}</legend>
    {choices.map(({words, value}) =>
      <label className={classes.of(
        'pill rounded-corners reachable unfilled focus-haloed hover-inverse-ink choice-inverse-ink choice-filled-without-anchors',
        not(words.includes(' ')) && 'one-word'
      )} key={value}>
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
