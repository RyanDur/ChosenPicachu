import {FC, PropsWithChildren} from 'react';
import {useCurrentPart} from './useCurrentPart';

export const PartBody: FC<PropsWithChildren> = ({children}) =>
  <section aria-labelledby={useCurrentPart().headingId} className="part-body">{children}</section>;
