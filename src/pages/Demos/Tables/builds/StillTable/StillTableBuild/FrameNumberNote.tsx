import {FC, useEffect, useEffectEvent} from 'react';
import {maybe, not} from '@ryandur/sand';
import {usePage} from '@page/pageWindow';
import {frameFacts, frameFactsChange, useFrameFacts} from '../../../frame';
import {numberPressedMessage, numberSaidMessage, PressedNumber, pressedNumber} from '../../../pressedNumber';
import {NumberNote, SpokenWordsContext, spokenWords} from './NumberNote';
import {usePressedNumber} from '../usePressedNumber';

export const FrameNumberNote: FC = () => {
  const page = usePage();
  const {facts, dispatch} = useFrameFacts();
  const {pressed, addressedNumber, press} = usePressedNumber();
  const {load} = facts;

  const pressedInTheFrame = useEffectEvent((number: PressedNumber): void => {
    dispatch(frameFactsChange.numberHeld({held: number}));
    press(number);
  });

  useEffect(() => maybe(load).map(({framed}) => {
    const hearing = ({source, origin, data}: MessageEvent): void => {
      if (source === framed && origin === page.origin) {
        numberPressedMessage.heard(data).map(pressed => pressed.map(pressedInTheFrame));
        numberSaidMessage.heard(data)
          .map(said => dispatch(frameFactsChange.numberSaid({said: said.orElse(undefined)})));
      }
    };
    page.addEventListener('message', hearing);
    return () => page.removeEventListener('message', hearing);
  }).orElse(() => undefined), [load, page, dispatch]);

  const tellTheFrame = useEffectEvent((framed: Window): void => {
    const number = addressedNumber();
    const drawnBehind = not(pressedNumber.alike(pressed, number));
    if (drawnBehind || pressedNumber.alike(number, frameFacts.numberHeldIn(facts))) return;
    framed.postMessage(numberPressedMessage.telling(number), page.origin);
    dispatch(frameFactsChange.numberHeld({held: number.orElse(undefined)}));
  });

  useEffect(() => {
    maybe(load).map(({framed}) => tellTheFrame(framed));
  }, [load, pressed]);

  return <SpokenWordsContext value={spokenWords.of(frameFacts.saidIn(facts))}><NumberNote/></SpokenWordsContext>;
};
