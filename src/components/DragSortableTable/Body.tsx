import {ComponentProps, FC} from 'react';
import {classes} from '@components';
import {BodyEvents, tableContexts} from './tableContexts';

export const Body: FC<ComponentProps<'tbody'> & BodyEvents> = ({onRowMoved, onRowLanded, onRowCarriedHome, className, children, ...tbody}) =>
  <tableContexts.Body.Provider value={{onRowMoved, onRowLanded, onRowCarriedHome}}>
    <tbody {...tbody} className={classes.of('body', 'reorderable', className)}>{children}</tbody>
  </tableContexts.Body.Provider>;
