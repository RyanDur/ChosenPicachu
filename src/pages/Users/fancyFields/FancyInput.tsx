import {FC, ChangeEvent, PropsWithChildren} from 'react';
import {classes, PropsWithClassName} from '@components';
import {format} from 'date-fns';
import './Fancy.css';

export type FancyInputProps = PropsWithClassName<{
  type?: 'text' | 'email' | 'date';
  required?: boolean;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  value?: string | Date;
  readOnly?: boolean;
  pattern?: string;
}>;

export const FancyInput: FC<PropsWithChildren<FancyInputProps>> = (
  {
    type = 'text',
    children,
    onChange,
    className,
    required = false,
    readOnly = false,
    pattern,
    value = ''
  }
) => <label className={classes.of(
  'fancy',
  'soft-cornered',
  className
)}>
  <span className={classes.of('fancy-title', 'bold', 'card-banded', required && 'alarm-starred')}>{children}</span>
  <input className="fancy-text writable soft-cornered lifted raisable"
    pattern={pattern}
    placeholder={type === 'date' ? undefined : ' '}
    readOnly={readOnly}
    required={required}
    value={value instanceof Date ? format(value, 'yyyy-MM-dd') : value}
    type={type}
    onChange={onChange}/>
</label>;
