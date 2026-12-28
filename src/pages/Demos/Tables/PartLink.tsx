import {FC} from 'react';
import {DemoLink} from '@pages/Demos/DemoLink';
import {TablePart, tableParts} from './partPages';

export const PartLink: FC<{part: TablePart}> = ({part}) =>
  <DemoLink to={tableParts.addressOf(part)}><cite>{tableParts.told(part).name}</cite></DemoLink>;
