import {accordionParts} from '@pages/Demos/Accordions/partPages';
import {TabLink} from '@pages/Demos/TabLink';
import {Tabs} from '@pages/Demos/tab';
import {DemoLink} from '@pages/Demos/DemoLink';
import {FC} from 'react';

const rememberedFoldAddress = accordionParts.addressOf('a-box-remembers-the-fold');

export const PaintOrderIntroduction: FC = () =>
  <p className="paragraph">Even with no z-index anywhere, one of three overlapping cards ends up on top. This part
    shows why, and then what one z-index does to it. It assumes what
    the <TabLink to={Tabs.accordions}>accordions tab</TabLink> gives: an element
    and <DemoLink to={rememberedFoldAddress}>a class</DemoLink>.</p>;
