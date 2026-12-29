import {FC} from 'react';
import {RememberedFoldCitation} from './RememberedFoldCitation';
import {DemoTopics} from '@pages/Demos';
import {TabLink} from '@pages/Demos/TabLink';
import {tabHeadings} from './tabHeadings';

export const ClassGloss: FC = () => <>
  A class is a name a style
  sheet’s <TabLink to={DemoTopics.accordions} heading={tabHeadings.exhibitSource}>rules</TabLink> pick out, as taught
  in the accordions part <RememberedFoldCitation/>.
</>;
