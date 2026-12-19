import {FC, PropsWithChildren, useEffect} from 'react';
import {maybe} from '@ryandur/sand';
import {usePage} from '@page';
import {frameHeard, frameHeardChange, useFramedTableTold} from './Frame';
import {numberPressedMessage} from './numberPressedMessage';
import {NumberSaid} from './NumberSaid';
import {numberSaidMessage} from './numberSaidMessage';
import {pressedNumber} from './pressedNumber';
import {usePressedNumber} from './usePressedNumber';

export const NumberSaidByTheFrame: FC<PropsWithChildren> = ({children}) => {
  const page = usePage();
  const {heard, dispatch} = useFramedTableTold();
  const {press} = usePressedNumber();
  const {load} = heard;

  useEffect(() => maybe(load).map(({framed}) => {
    const hearing = ({source, origin, data}: MessageEvent): void => {
      if (source === framed && origin === page.origin) {
        numberPressedMessage.heard(data).map(pressed => pressed.map(press));
        numberSaidMessage.heard(data).map(said => dispatch(frameHeardChange.numberSaid(said.orElse(undefined))));
      }
    };
    page.addEventListener('message', hearing);
    return () => page.removeEventListener('message', hearing);
  }).orElse(() => undefined), [load, page, press, dispatch]);

  useEffect(() => maybe(load).map(({framed}) => {
    // In WebKit a post returned straight from a listener names the frame as its own sender, and the frame refuses it.
    const tellTheFrame = (): void => {
      framed.postMessage(numberPressedMessage.telling(pressedNumber.readFrom(page.location.search)), page.origin);
    };
    page.addEventListener('popstate', tellTheFrame);
    tellTheFrame();
    return () => page.removeEventListener('popstate', tellTheFrame);
  }).orElse(() => undefined), [load, page]);

  return <>{children}<NumberSaid said={frameHeard.saidIn(heard)}/></>;
};
