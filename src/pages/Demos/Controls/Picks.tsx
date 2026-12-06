import {not} from '@ryandur/sand';
import {classes, PropsWithClassName, useHydrated} from '@components';
import {Choice} from '@components/PillGlider';
import './Picks.css';

type Props<T extends string> = PropsWithClassName<{
  label: string;
  choices: readonly Choice<T>[];
  chosen: T;
  onPicked: (value: T) => void;
  typeScale?: 'sub-title' | 'paragraph';
}>;

export const Picks = <T extends string>({
  label,
  className,
  choices,
  chosen,
  onPicked,
  typeScale = 'sub-title'
}: Props<T>) => {
  const hydrated = useHydrated();
  return <fieldset className={classes.of('picks', 'borderless', 'veiled-rule-below', className)}>
    <legend className="off-screen">{label}</legend>
    {choices.map(({words, value}) =>
      <label key={value} className={classes.of('pick', typeScale, 'choice-underlined', 'focus-ringed')}>
        {words}
        <input type="radio"
          className="off-screen"
          name={label}
          value={value}
          checked={chosen === value}
          disabled={not(hydrated)}
          onChange={() => onPicked(value)}/>
      </label>)}
  </fieldset>;
};
