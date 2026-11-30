import {FC, PropsWithChildren} from 'react';
import {useThePart} from './useThePart';

export const PartItself: FC<PropsWithChildren> = ({children}) =>
  <section aria-labelledby={useThePart().headingId} className="part-itself">{children}</section>;
