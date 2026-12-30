import {Menu} from '@components/Menu';
import {FC} from 'react';
import {not} from '@ryandur/sand';
import {useHydration} from '@components';
import {Period} from '@components/market/candles';
import {PeriodChartKind} from '../chartKinds';
import {useDesk} from '../desk';
import './PeriodMenu.css';

const spoken: Record<PeriodChartKind, string> = {price: 'price', candles: 'candle'};

type Props = {
  id: string;
  kind: PeriodChartKind;
};

export const PeriodMenu: FC<Props> = ({id, kind}) => {
  const {periodOf, choosePeriod} = useDesk();
  const period = periodOf(kind);
  const hydrated = useHydration();
  return <>
    <button type="button" className="period-toggle rounded-corners field borderless attentive smoked-while-disabled focus-ringed caption reachable"
      popoverTarget={id} disabled={not(hydrated)}>
      <span className="off-screen">{`${spoken[kind]} period`}</span>{' '}{period}
    </button>
    <Menu id={id} tabIndex={-1} popover="auto" className="raised-card sub-title" aria-label={`${spoken[kind]} period by`}>
      {Object.values(Period).map(option =>
        <li key={option}>
          <button type="button" className="choosable"
            popoverTarget={id} popoverTargetAction="hide"
            aria-current={option === period ? 'true' : undefined}
            onClick={() => choosePeriod(kind, option)}>{option}</button>
        </li>
      )}
    </Menu>
  </>;
};
