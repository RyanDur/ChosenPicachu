import {FC} from 'react';
import {classes, PropsWithClassName} from '@components';
import './Loading.css';

type LoadingProps = PropsWithClassName<{label?: string}>;

export const Loading: FC<LoadingProps> = ({className, label = 'loading'}) =>
  <progress className={classes.of('loading', 'bare', 'borderless', 'unfilled', 'circular', 'ink', 'spinning-dots', className)} aria-label={label}/>;
