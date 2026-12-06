import {ComponentProps, FC} from 'react';
import {classes} from '@components';

export const Item: FC<Omit<ComponentProps<'button'>, 'type'>> = ({className, ...button}) =>
  <button {...button} type="button"
    className={classes.of('item', className, 'unfilled', 'borderless', 'muted-rule-below', 'shadow-ringed', 'soft-press-glowing')}/>;
