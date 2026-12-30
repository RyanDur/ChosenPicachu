import {FC} from 'react';
import {Tabs} from '@pages/Demos/tab';
import {TabLink} from '@pages/Demos/TabLink';
import {exhibitSourceHeadingId} from '../exhibitSourceHeadingId';

export const RememberedFoldIntroduction: FC = () =>
  <p className="paragraph">A fold has to keep whether it is open somewhere. This part keeps it in a hidden input and
    lets a rule in the style sheet read it, with no script. It builds on “<TabLink to={Tabs.accordions}
    heading={exhibitSourceHeadingId}>The exhibit’s source</TabLink>” on the accordions tab, for elements, tags,
    screen readers, dials, style sheets, rules, selectors and properties.</p>;
