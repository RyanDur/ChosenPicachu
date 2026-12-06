import {FC, ChangeEvent, PropsWithChildren} from 'react';
import {classes, PropsWithClassName} from '@components';
import {format} from 'date-fns';
import './Fancy.css';

export type FancyInputProps = PropsWithClassName<{
  type?: 'text' | 'email' | 'date';
  required?: boolean;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  inputClass?: string;
  labelClass?: string;
  value?: string | Date;
  readOnly?: boolean;
  disabled?: boolean;
  pattern?: string;
}>;

export const FancyInput: FC<PropsWithChildren<FancyInputProps>> = (
  {
    type = 'text',
    children,
    onChange,
    className,
    inputClass,
    labelClass,
    required = false,
    readOnly = false,
    disabled = false,
    pattern,
    value = ''
  }
) => <label className={classes.of(
  'fancy',
  'soft-cornered',
  className
)}>
  <span className={classes.of('fancy-title', 'ellipsis', 'bold', 'card-banded', required && 'alarm-starred', labelClass)}>{children}</span>
  <input className={classes.of('fancy-text', 'writable', 'soft-cornered', 'lifted', 'raisable', inputClass)}
    pattern={pattern}
    placeholder={type === 'date' ? undefined : ' '}
    readOnly={readOnly}
    disabled={disabled}
    required={required}
    value={value instanceof Date ? format(value, 'yyyy-MM-dd') : value}
    type={type}
    onChange={onChange}/>
</label>;
