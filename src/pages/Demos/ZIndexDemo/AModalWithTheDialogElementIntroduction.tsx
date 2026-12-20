import {FC} from 'react';
import {PartLink} from './PartLink';

export const AModalWithTheDialogElementIntroduction: FC = () =>
  <p className="paragraph">A dialog asks a question and waits for the answer. This part opens one two ways, and shows
    which of the two keeps the page waiting behind it. It assumes
    what <PartLink part="why-third-is-on-top"/> through <PartLink
    part="why-the-popover-wins"/> give: the rules the browser stacks boxes by, and the top layer, which an open popover
    is drawn in, above every stacking context on the page.</p>;
