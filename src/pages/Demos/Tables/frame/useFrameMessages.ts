import {useEffect, useEffectEvent} from 'react';
import {maybe} from '@ryandur/sand';
import {usePage} from '@page/pageWindow';
import {FrameLoad} from './frameFacts';

type Hearing = {
  readonly load?: FrameLoad;
  readonly hears: (message: unknown) => void;
};

export const useFrameMessages = ({load, hears}: Hearing): void => {
  const page = usePage();
  const heard = useEffectEvent(hears);

  useEffect(() => maybe(load).map(({framed}) => {
    const hearing = ({source, origin, data}: MessageEvent): void => {
      if (source === framed && origin === page.origin) heard(data);
    };
    page.addEventListener('message', hearing);
    return () => page.removeEventListener('message', hearing);
  }).orElse(() => undefined), [load, page]);
};
