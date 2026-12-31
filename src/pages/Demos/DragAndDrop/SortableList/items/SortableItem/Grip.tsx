import {FC} from 'react';
import {maybe, not} from '@ryandur/sand';
import Handle from '@components/grip.svg';
import {useHydration} from '@components';
import {DemoButton} from '@pages/Demos/DemoButton';
import {dragSortChange} from '../../../dragSort';
import {useDragSortDispatch} from './useDragSortDispatch';

const steps: Record<string, 1 | -1> = {ArrowRight: 1, ArrowLeft: -1};

export const Grip: FC<{item: string}> = ({item}) => {
  const dispatch = useDragSortDispatch();

  return <DemoButton type="button"
    disabled={not(useHydration())}
    className="grip handle borderless unfilled smoked-while-disabled focus-ringed reachable"
    aria-label={`grip for ${item}`}
    onPointerDown={() => dispatch(dragSortChange.gripped({item}))}
    onPointerUp={() => dispatch(dragSortChange.gripEnded())}
    onPointerCancel={() => dispatch(dragSortChange.gripEnded())}
    onKeyDown={event => maybe(steps[event.key]).map(step => {
      event.preventDefault();
      dispatch(dragSortChange.stepped({item, step}));
    })}>
    <Handle/>
  </DemoButton>;
};
