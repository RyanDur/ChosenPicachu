import {FC} from 'react';
import {accordionParts} from '../partPages';
import {RememberedFoldLink} from './RememberedFoldLink';

export const RememberedFoldCitation: FC = () =>
  <RememberedFoldLink><cite>{accordionParts.told('a-box-remembers-the-fold').name}</cite></RememberedFoldLink>;
