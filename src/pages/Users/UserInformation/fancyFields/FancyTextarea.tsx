import {classes, PropsWithClassName} from '@components';
import {FC, ChangeEvent} from 'react';
import {Consumer} from '@ryandur/sand';
import './Fancy.css';

type FancyTextareaProps = PropsWithClassName<{
  onChange: Consumer<ChangeEvent<HTMLTextAreaElement>>;
  value?: string;
  readOnly?: boolean;
}>;

export const FancyTextarea: FC<FancyTextareaProps> = (
  {
    onChange,
    value = '',
    readOnly,
    className
  }) =>
  <label className={classes.of(
    'fancy',
    'soft-cornered',
    className
  )}>
    <span className="fancy-title bold card-banded">Details</span>
    <textarea name="details" className="fancy-text writable rounded-corners lifted raisable"
      placeholder=" "
      value={value}
      readOnly={readOnly}
      onChange={onChange}/>
  </label>;
