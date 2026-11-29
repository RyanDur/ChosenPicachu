import {FC, PropsWithChildren} from 'react';

export const NumberedNotes: FC<PropsWithChildren> = ({children}) =>
  <ol className="notes field-inverse-filled inverse-ink">{children}</ol>;
