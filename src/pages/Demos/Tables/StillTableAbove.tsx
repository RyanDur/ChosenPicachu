import {FC} from 'react';
import {Exhibit, ExhibitFoot} from '../Exhibit';
import {stillExhibitName} from './stillExhibitName';
import {StillTableInItsWorld} from './StillTableInItsWorld';

export const StillTableAbove: FC = () =>
  <Exhibit name={stillExhibitName}>
    <StillTableInItsWorld/>
    <ExhibitFoot><strong className="bold">{`${stillExhibitName}.`}</strong> Headers on both axes, columns that
      hold their widths, and numbers filled once from the exchange.</ExhibitFoot>
  </Exhibit>;
