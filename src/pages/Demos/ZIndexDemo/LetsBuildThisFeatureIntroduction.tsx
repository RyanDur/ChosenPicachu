import {FC} from 'react';
import {PartLink} from './PartLink';

export const LetsBuildThisFeatureIntroduction: FC = () =>
  <p className="paragraph">Two short tutorials: a menu that opens beside its button, and banners that slide in. Both
    are popovers. This part assumes
    what <PartLink part="why-third-is-on-top"/> through <PartLink part="why-the-popover-wins"/> give: what a
    z-index does and where it stops counting, a popover in the top layer, and, for the site’s menu, a component, its
    state and an event.</p>;
