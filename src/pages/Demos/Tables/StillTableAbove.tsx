import {FC} from 'react';
import {StillExhibit} from './StillExhibit';
import {StillExhibitFoot} from './StillExhibitFoot';
import {StillTableInItsWorld} from './StillTableInItsWorld';

export const StillTableAbove: FC = () =>
  <StillExhibit>
    <StillTableInItsWorld/>
    <StillExhibitFoot>Headers on both axes, columns that hold their widths, and numbers filled once from the
      exchange.</StillExhibitFoot>
  </StillExhibit>;
