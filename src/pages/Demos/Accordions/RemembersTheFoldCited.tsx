import {FC} from 'react';
import {accordionParts} from './part-pages';
import {RemembersTheFoldLink} from './RemembersTheFoldLink';

export const RemembersTheFoldCited: FC = () =>
  <RemembersTheFoldLink><cite>{accordionParts.told('a-box-remembers-the-fold').name}</cite></RemembersTheFoldLink>;
