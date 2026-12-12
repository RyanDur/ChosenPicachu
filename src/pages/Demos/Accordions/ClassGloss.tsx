import {FC} from 'react';
import {RemembersTheFoldCited} from './RemembersTheFoldCited';
import {DemoTopics} from '@pages/Demos';
import {TabLink} from '@pages/Demos/TabLink';
import {tabHeadings} from './tab-headings';

export const ClassGloss: FC = () => <>
  A class is a name a style
  sheet’s <TabLink to={DemoTopics.accordions} heading={tabHeadings.exhibitSource}>rules</TabLink> pick out, as taught
  in the accordions part <RemembersTheFoldCited/>.
</>;
