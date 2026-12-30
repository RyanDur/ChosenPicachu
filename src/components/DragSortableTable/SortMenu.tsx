import {Menu} from '@components/Menu';
import {FC} from 'react';
import {tableActions, sorting} from './model';
import {useHeaderEvents, useTableDispatch, useMeasuringRef} from './sortableTable';
import {maybe, not} from '@ryandur/sand';
import {useHydration} from '@components';
import {selfMeasures} from './measurement';

export const SortMenu: FC<{column: string}> = ({column}) => {
  const {onSorted} = useHeaderEvents();
  const dispatch = useTableDispatch();
  const hydrated = useHydration();
  const measuredToggle = useMeasuringRef(selfMeasures.sortControl, column);

  return <>
    <button ref={measuredToggle} type="button" tabIndex={0} disabled={not(hydrated)} className="menu-toggle rounded-corners borderless unfilled muted-ink attentive"
      popoverTarget={`sort-${column}`}
      onPointerDown={event => event.stopPropagation()}
      aria-label={`sort ${column}`}/>
    <Menu id={`sort-${column}`} tabIndex={-1} popover="auto" className="raised-card sub-title" aria-label={`sort ${column} by`}
      onPointerDown={event => event.stopPropagation()}>
      {sorting.choices.map(choice =>
        <li key={choice}>
          <button type="button" tabIndex={0} className="choosable" value={choice}
            popoverTarget={`sort-${column}`} popoverTargetAction="hide"
            onClick={() => {
              const direction = sorting.directionOf(choice);
              maybe(onSorted).map(sorted => sorted({column, direction}));
              dispatch(tableActions.sortChosen({column, direction}));
            }}>{choice}</button>
        </li>)}
    </Menu>
  </>;
};
