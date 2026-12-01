import {FC} from 'react';
import {Exhibit, ExhibitFoot} from '../Exhibit';
import {useControls} from '../Controls';
import {madeUpRows, stillDocument, StillTable} from './Builds/StillTable';
import {TableFrame} from './Frame';

const name = 'The table, standing still';
const caption = 'Totals by lookback';

export const StillExhibit: FC = () => {
  const {world} = useControls();
  const table = <StillTable caption={caption} rows={madeUpRows}/>;
  return <Exhibit name={name}>
    {world === 'vanilla'
      ? <TableFrame title="the still table, in vanilla" assembled={stillDocument}>{table}</TableFrame>
      : table}
    <ExhibitFoot>
      <strong className="bold">{`${name}.`}</strong> Headers on both axes, and columns that hold their widths.
    </ExhibitFoot>
  </Exhibit>;
};
