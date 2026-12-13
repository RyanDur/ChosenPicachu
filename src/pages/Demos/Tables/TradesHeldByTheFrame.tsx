import {FC, PropsWithChildren, useEffect, useState} from 'react';
import {maybe} from '@ryandur/sand';
import {usePage} from '@page';
import {useFramedTableTold} from './Frame';
import {tradesHeld} from './tradesHeld';
import {tradesHeldMessage} from './tradesHeldMessage';
import {tradesAskedMessage} from './tradesAskedMessage';
import {TheTradesHeld} from './theTradesHeld';

export const TradesHeldByTheFrame: FC<PropsWithChildren> = ({children}) => {
  const page = usePage();
  const {framed} = useFramedTableTold().heard;
  const [told, heardTelling] = useState(tradesHeld.noneYet);

  useEffect(() => maybe(framed).map(frame => {
    const hearing = ({source, origin, data}: MessageEvent): void => {
      if (source === frame && origin === page.origin) tradesHeldMessage.heard(data).map(heardTelling);
    };
    page.addEventListener('message', hearing);
    frame.postMessage(tradesAskedMessage.telling(), page.origin);
    return () => page.removeEventListener('message', hearing);
  }).orElse(() => undefined), [framed, page]);

  return <TheTradesHeld value={told}>{children}</TheTradesHeld>;
};
