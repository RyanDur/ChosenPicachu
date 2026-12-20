import {ChangeEvent, ComponentProps, FC, useId, useState} from 'react';
import {maybe} from '@ryandur/sand';
import {classes} from '@components';
import {clockFieldLook} from './clockFieldLook';

type AmountFieldProps = Pick<ComponentProps<'input'>, 'value' | 'min' | 'max' | 'onChange'> & {readonly label: string};

export const AmountField: FC<AmountFieldProps> = ({label, value, onChange, ...limits}) => {
  const id = useId();
  const [isEmptied, setIsEmptied] = useState(false);
  const changes = (event: ChangeEvent<HTMLInputElement>): void => {
    setIsEmptied(event.currentTarget.value === '');
    maybe(onChange).map(tells => tells(event));
  };
  return <>
    <label htmlFor={id}>{label}</label>
    <input {...limits} type="number" id={id} step={1} inputMode="numeric"
      className={classes.of('clock-amount', clockFieldLook)}
      value={isEmptied ? '' : value} onChange={changes} onBlur={() => setIsEmptied(false)}/>
  </>;
};
