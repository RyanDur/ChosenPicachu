import {FC} from 'react';
import {FixedBannerExhibit} from './FixedBannerExhibit';
import {PartLink} from '../partLinks';
import {StackingQuestion} from './StackingQuestion';
import '../../Passages.css';

export const FixedBannerPart: FC = () => <>
  <FixedBannerExhibit/>
  <ol className="passages raised-card padded">
    <li className="passage">
      <p className="paragraph">The banner in the exhibit meets what the list
        in <PartLink part="what-else-forms-a-stacking-context"/> met, at the window’s edge: its 9999 counts only
        inside the card it is written in.
      </p>
    </li>
  </ol>
  <StackingQuestion/>
</>;
