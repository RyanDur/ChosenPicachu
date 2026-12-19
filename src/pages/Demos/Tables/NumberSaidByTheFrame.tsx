import {FC, PropsWithChildren, useEffect, useEffectEvent} from 'react';
import {maybe} from '@ryandur/sand';
import {usePage} from '@page';
import {frameHeard, frameHeardChange, useFramedTableTold} from './Frame';
import {numberPressedMessage} from './numberPressedMessage';
import {NumberSaid} from './NumberSaid';
import {numberSaidMessage} from './numberSaidMessage';
import {PressedNumber, pressedNumber} from './pressedNumber';
import {TheWordsSaid} from './theWordsSaid';
import {usePressedNumber} from './usePressedNumber';
import {wordsSaid} from './wordsSaid';

export const NumberSaidByTheFrame: FC<PropsWithChildren> = ({children}) => {
  const page = usePage();
  const {heard, dispatch} = useFramedTableTold();
  const {pressed, press} = usePressedNumber();
  const {load} = heard;

  const pressedInTheFrame = useEffectEvent((number: PressedNumber): void => {
    dispatch(frameHeardChange.numberHeld(number));
    press(number);
  });

  useEffect(() => maybe(load).map(({framed}) => {
    const hearing = ({source, origin, data}: MessageEvent): void => {
      if (source === framed && origin === page.origin) {
        numberPressedMessage.heard(data).map(told => told.map(pressedInTheFrame));
        numberSaidMessage.heard(data).map(said => dispatch(frameHeardChange.numberSaid(said.orElse(undefined))));
      }
    };
    page.addEventListener('message', hearing);
    return () => page.removeEventListener('message', hearing);
  }).orElse(() => undefined), [load, page, dispatch]);

  const tellTheFrame = useEffectEvent((framed: Window): void => {
    if (pressedNumber.alike(pressed, frameHeard.numberHeldIn(heard))) return;
    framed.postMessage(numberPressedMessage.telling(pressed), page.origin);
    dispatch(frameHeardChange.numberHeld(pressed.orElse(undefined)));
  });

  useEffect(() => {
    maybe(load).map(({framed}) => tellTheFrame(framed));
  }, [load, pressed]);

  return <>
    {children}
    <TheWordsSaid value={wordsSaid.of(frameHeard.saidIn(heard))}><NumberSaid/></TheWordsSaid>
  </>;
};
