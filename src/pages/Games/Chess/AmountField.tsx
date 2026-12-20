import {ChangeEvent, FC, useId, useState} from 'react';
import {maybe} from '@ryandur/sand';
import {classes} from '@components';
import {clockFieldLook} from './clockFieldLook';

type AmountFieldProps = {
  readonly label: string;
  readonly value: number;
  readonly min: number;
  readonly max: number;
  readonly whenEmptied?: number;
  readonly onTyped: (typed: number) => void;
};

export const AmountField: FC<AmountFieldProps> = ({label, value, min, max, whenEmptied, onTyped}) => {
  const id = useId();
  const [isEmptied, setIsEmptied] = useState(false);
  const typed = ({currentTarget}: ChangeEvent<HTMLInputElement>): void => {
    const empties = currentTarget.value === '';
    setIsEmptied(empties);
    if (empties) maybe(whenEmptied).map(onTyped);
    else onTyped(Math.floor(currentTarget.valueAsNumber));
  };
  return <>
    <label htmlFor={id}>{label}</label>
    <input type="number" id={id} min={min} max={max} step={1} inputMode="numeric"
      className={classes.of('clock-amount', clockFieldLook)}
      value={isEmptied ? '' : String(value)} onChange={typed} onBlur={() => setIsEmptied(false)}/>
  </>;
};
