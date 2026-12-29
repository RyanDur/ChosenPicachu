import {FC, PropsWithChildren, useEffect, useEffectEvent} from 'react';
import {maybe, not} from '@ryandur/sand';
import {usePage} from '@page/thePage';
import {frameHeard, frameHeardChange, useFramedTableTold} from './Frame';
import {numberPressedMessage} from './numberPressedMessage';
import {NumberNote} from './NumberNote';
import {numberSaidMessage} from './numberSaidMessage';
import {PressedNumber, pressedNumber} from './pressedNumber';
import {WordsSaidContext} from './wordsSaidContext';
import {usePressedNumber} from './usePressedNumber';
import {wordsSaid} from './wordsSaid';

export const FrameNumberProvider: FC<PropsWithChildren> = ({children}) => {
  const page = usePage();
  const {heard, dispatch} = useFramedTableTold();
  const {pressed, inTheAddress, press} = usePressedNumber();
  const {load} = heard;

  const pressedInTheFrame = useEffectEvent((number: PressedNumber): void => {
    dispatch(frameHeardChange.numberHeld({held: number}));
    press(number);
  });

  useEffect(() => maybe(load).map(({framed}) => {
    const hearing = ({source, origin, data}: MessageEvent): void => {
      if (source === framed && origin === page.origin) {
        numberPressedMessage.heard(data).map(told => told.map(pressedInTheFrame));
        numberSaidMessage.heard(data)
          .map(said => dispatch(frameHeardChange.numberSaid({said: said.orElse(undefined)})));
      }
    };
    page.addEventListener('message', hearing);
    return () => page.removeEventListener('message', hearing);
  }).orElse(() => undefined), [load, page, dispatch]);

  const tellTheFrame = useEffectEvent((framed: Window): void => {
    const number = inTheAddress();
    const drawnBehind = not(pressedNumber.alike(pressed, number));
    if (drawnBehind || pressedNumber.alike(number, frameHeard.numberHeldIn(heard))) return;
    framed.postMessage(numberPressedMessage.telling(number), page.origin);
    dispatch(frameHeardChange.numberHeld({held: number.orElse(undefined)}));
  });

  useEffect(() => {
    maybe(load).map(({framed}) => tellTheFrame(framed));
  }, [load, pressed]);

  return <>
    {children}
    <WordsSaidContext value={wordsSaid.of(frameHeard.saidIn(heard))}><NumberNote/></WordsSaidContext>
  </>;
};
