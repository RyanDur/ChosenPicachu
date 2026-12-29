import {FC} from 'react';
import {FixedBannerExhibit} from './FixedBannerExhibit';
import {PartLink} from './PartLink';
import {StackingQuestion} from './StackingQuestion';
import '../Runs.css';

export const FixedBannerPart: FC = () => <>
  <FixedBannerExhibit/>
  <ol className="runs raised-card padded">
    <li className="run">
      <p className="paragraph">The banner in the exhibit meets what the list
        in <PartLink part="what-else-forms-a-stacking-context"/> met, at the window’s edge: its 9999 counts only
        inside the card it is written in.
      </p>
    </li>
  </ol>
  <StackingQuestion/>
</>;
