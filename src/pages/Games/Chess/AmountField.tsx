import {ComponentProps, FC, useId} from 'react';
import {classes} from '@components';
import {clockFieldLook} from './clockFieldLook';

type AmountFieldProps = Pick<ComponentProps<'input'>, 'value' | 'min' | 'max' | 'onChange' | 'onBlur'> & {
  readonly label: string;
};

export const AmountField: FC<AmountFieldProps> = ({label, value, onChange, onBlur, ...limits}) => {
  const id = useId();
  return <>
    <label className="clock-label" htmlFor={id}>{label}</label>
    <input {...limits} type="number" id={id} step={1} inputMode="numeric"
      className={classes.of('clock-amount', clockFieldLook)}
      value={value} onChange={onChange} onBlur={onBlur}/>
  </>;
};
