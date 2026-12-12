import {ComponentProps, FC} from 'react';
import {classes} from '@components';
import {BodyEvents, tableContexts} from './tableContexts';

export const Body: FC<ComponentProps<'tbody'> & BodyEvents> = ({onRowMoved, onRowLanded, className, children, ...tbody}) =>
  <tableContexts.Body.Provider value={{onRowMoved, onRowLanded}}>
    <tbody {...tbody} className={classes.of('body', 'reorderable', className)}>{children}</tbody>
  </tableContexts.Body.Provider>;
