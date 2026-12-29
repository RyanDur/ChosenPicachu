import {FC, PropsWithChildren, ReactNode} from 'react';
import './RecipeFigure.css';
import {classes, PropsWithClassName} from '@components';

type Props = PropsWithChildren<PropsWithClassName<{viewBox: string; lead: string; says: ReactNode}>>;

export const Figure: FC<Props> = ({viewBox, lead, says, className, children}) =>
  <figure className={classes.of('recipe-figure', className)}>
    <svg className="recipe-drawing center ink-filled" viewBox={viewBox} aria-hidden="true">{children}</svg>
    <figcaption className="caption"><strong className="bold">{lead}.</strong> {says}</figcaption>
  </figure>;
