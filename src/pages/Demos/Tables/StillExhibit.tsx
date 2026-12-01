import {FC, PropsWithChildren, ReactNode} from 'react';
import {Exhibit, ExhibitFoot} from '../Exhibit';
import {useControls} from '../Controls';
import {marketSnapshot, StillTable, stillTableFrame} from './Builds/StillTable';
import {TableFrame} from './Frame';
import {useMarketSnapshot} from './useMarketSnapshot';

const name = 'The table, standing still';
const caption = 'Totals by lookback';

const ReactStillTable: FC = () => {
  const {rows, busy, refused} = useMarketSnapshot();
  return <>
    <StillTable caption={caption} rows={rows} busy={busy}/>
    <p className="paragraph" role="status">{refused && 'The market didn’t answer. Reload to try again.'}</p>
  </>;
};

const StandingStillTable: FC = () => {
  const {world} = useControls();
  return world === 'vanilla'
    ? <TableFrame title={stillTableFrame.title} assembled={stillTableFrame.assembled}>
      <StillTable caption={caption} rows={marketSnapshot.waitingRows} busy/>
    </TableFrame>
    : <ReactStillTable/>;
};

type Told = PropsWithChildren<{
  opening?: ReactNode;
}>;

export const StillExhibit: FC<Told> = ({opening, children}) =>
  <Exhibit name={name}>
    {opening}
    <StandingStillTable/>
    {children}
    <ExhibitFoot>
      <strong className="bold">{`${name}.`}</strong> Headers on both axes, columns that hold their widths, and
      numbers filled once from the exchange.
    </ExhibitFoot>
  </Exhibit>;
