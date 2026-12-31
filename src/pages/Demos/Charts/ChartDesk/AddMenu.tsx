import {FC} from 'react';
import {has, not} from '@ryandur/sand';
import {useHydration} from '@components';
import {Menu} from '@components/Menu';
import {DemoButton} from '@pages/Demos/DemoButton';
import {ChartKind, chartKinds} from '../chartKinds';
import {useDesk} from '../desk';

type Props = {
  onChosen: (kind: ChartKind) => void;
};

export const AddMenu: FC<Props> = ({onChosen}) => {
  const {absentKinds} = useDesk();
  const hydrated = useHydration();
  return has(absentKinds) && <>
    <DemoButton type="button" className="add-chart rounded-corners button secondary circular round-glyph"
      popoverTarget="add-chart" disabled={not(hydrated)}
      aria-label="Add a chart">+
    </DemoButton>
    <Menu id="add-chart" tabIndex={-1} popover="auto" className="raised-card sub-title"
      aria-label="charts to add">
      {chartKinds.all.map(kind =>
        <li key={kind} hidden={not(absentKinds.includes(kind))}>
          <button type="button" className="choosable"
            popoverTarget="add-chart" popoverTargetAction="hide"
            onClick={() => onChosen(kind)}>{chartKinds.names[kind]}</button>
        </li>)}
    </Menu>
  </>;
};
