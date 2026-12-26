import {FC, PropsWithChildren, ReactNode} from 'react';
import {useShownOnApproach} from '@components/shownOnApproach';
import './Defined.css';

export const Defined: FC<PropsWithChildren<{term: string; definition: ReactNode}>> = ({term, definition, children}) => {
  const {opener, shown} = useShownOnApproach();
  return <>
    <button {...opener}
      type="button"
      className="term borderless unfilled dotted-underlined focus-ringed"
      popoverTarget={shown.id}
      popoverTargetAction="show">{children}</button>
    <span {...shown}
      role="definition"
      aria-label={term}
      className="term-definition card rounded-corners lifted paragraph">{definition}</span>
  </>;
};
