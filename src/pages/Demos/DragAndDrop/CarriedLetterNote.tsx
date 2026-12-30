import {FC, PropsWithChildren} from 'react';
import {ResultNote} from '@pages/Demos/Exhibit';

export const CarriedLetterNote: FC<PropsWithChildren> = ({children}) =>
  <ResultNote label="On an iPhone:">the items in this window carry their letter, so you can drag them here. The code
    above doesn’t do that yet, so in your own page Safari would drop the item as soon as it is lifted. {children}
  </ResultNote>;
