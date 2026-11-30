import {FC, PropsWithChildren} from 'react';
import {useThePart} from './useThePart';

export const PartBody: FC<PropsWithChildren> = ({children}) =>
  <section aria-labelledby={useThePart().headingId} className="part-body">{children}</section>;
