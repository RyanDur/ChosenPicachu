import {FC, PropsWithChildren, ReactNode} from 'react';
import {Exhibit, ExhibitFoot} from '../Exhibit';
import {useControls} from '../Controls';
import {madeUpRows, stillDocument, StillTable} from './Builds/StillTable';
import {TableFrame} from './Frame';

const name = 'The table, standing still';
const caption = 'Totals by lookback';

const StandingStillTable: FC = () => {
  const {world} = useControls();
  const table = <StillTable caption={caption} rows={madeUpRows}/>;
  return world === 'vanilla'
    ? <TableFrame title="the still table, in vanilla" assembled={stillDocument}>{table}</TableFrame>
    : table;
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
      <strong className="bold">{`${name}.`}</strong> Headers on both axes, and columns that hold their widths.
    </ExhibitFoot>
  </Exhibit>;
