import {TabLink} from '@pages/Demos/TabLink';
import {DemoTopics} from '@pages/Demos';
import {FC} from 'react';

export const DialNote: FC<{reads: string}> = ({reads}) =>
  <p className="paragraph pretty-wrapped">
    The <TabLink to={DemoTopics.accordions}>dial</TabLink> changes which {reads} you are reading about. Keep and Hide
    are this page’s names for the choices, not platform keywords, and where a step depends on the dial, the dial sits
    on the step.
  </p>;
