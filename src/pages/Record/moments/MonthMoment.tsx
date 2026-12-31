import {FC, PropsWithChildren} from 'react';
import {calendar, MonthHeading} from '../calendar';
import {useMomentConcerns} from './useMomentConcerns';
import '../Moments.css';

export const MonthMoment: FC<PropsWithChildren<{heading: MonthHeading}>> = ({heading: {date, title, id}, children}) => {
  const momentConcerns = useMomentConcerns();
  return <li className="moment trim-rail-along" id={id} tabIndex={-1}>
    <time dateTime={calendar.isoDateOf(date)} className="month caption bold">{calendar.monthOf(date)}</time>
    <hgroup className="moment-heading">
      <h4 className="moment-title sub-title void-dot-before">{title}</h4>
      {momentConcerns.whenNamed(concerns => <p className="concerns caption">{concerns}</p>)}
    </hgroup>
    {children}
  </li>;
};
