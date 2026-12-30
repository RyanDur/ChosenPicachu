import {FC, PropsWithChildren, ReactNode} from 'react';
import {useApproachPopover} from '@components';
import './DefinedTerm.css';

type Props = PropsWithChildren<{term: string; definition: ReactNode}>;

export const DefinedTerm: FC<Props> = ({term, definition, children}) => {
  const {opener, shown} = useApproachPopover();
  return <>
    <button {...opener}
      type="button"
      className="term borderless unfilled dotted-underlined focus-ringed"
      popoverTarget={shown.id}
      popoverTargetAction="show">{children}</button>
    <span {...shown}
      role="definition"
      aria-label={term}
      className="term-definition raised-card paragraph">{definition}</span>
  </>;
};
