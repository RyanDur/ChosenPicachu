import {FC, PropsWithChildren} from 'react';

export const FoldBar: FC<PropsWithChildren> = ({children}) =>
  <summary className="fold-bar sub-title-glyph-before">
    <hgroup className="story card rounded-corners lifted">{children}</hgroup>
  </summary>;
