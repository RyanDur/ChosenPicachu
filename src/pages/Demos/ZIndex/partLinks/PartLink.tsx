import {FC} from 'react';
import {DemoLink} from '@pages/Demos/DemoLink';
import {ZIndexPart, zIndexParts} from '../partPages';

export const PartLink: FC<{part: ZIndexPart}> = ({part}) =>
  <DemoLink to={zIndexParts.addressOf(part)}><cite>{zIndexParts.overviewOf(part).name}</cite></DemoLink>;
