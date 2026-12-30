import {FC} from 'react';
import {RememberedFoldCitation} from './partLinks';
import {Tabs} from '@pages/Demos/tab';
import {TabLink} from '@pages/Demos/TabLink';
import {exhibitSourceHeadingId} from './exhibitSourceHeadingId';

export const ClassGloss: FC = () => <>
  A class is a name a style
  sheet’s <TabLink to={Tabs.accordions} heading={exhibitSourceHeadingId}>rules</TabLink> pick out, as taught
  in the accordions part <RememberedFoldCitation/>.
</>;
