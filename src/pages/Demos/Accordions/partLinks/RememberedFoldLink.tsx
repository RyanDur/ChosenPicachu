import {FC, PropsWithChildren} from 'react';
import {DemoLink} from '@pages/Demos/DemoLink';
import {accordionParts} from '../partPages';

export const RememberedFoldLink: FC<PropsWithChildren> = ({children}) =>
  <DemoLink to={accordionParts.addressOf('a-box-remembers-the-fold')}>{children}</DemoLink>;
