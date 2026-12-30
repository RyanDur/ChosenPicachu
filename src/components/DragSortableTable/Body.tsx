import {ComponentProps, FC} from 'react';
import {classes} from '@components';
import {BodyEvents, BodyEventsContext} from './sortableTable';

export const Body: FC<ComponentProps<'tbody'> & BodyEvents> = ({onRowMoved, onRowLanded, onRowCarriedHome, className, children, ...tbody}) =>
  <BodyEventsContext.Provider value={{onRowMoved, onRowLanded, onRowCarriedHome}}>
    <tbody {...tbody} className={classes.of('body', 'reorderable', className)}>{children}</tbody>
  </BodyEventsContext.Provider>;
