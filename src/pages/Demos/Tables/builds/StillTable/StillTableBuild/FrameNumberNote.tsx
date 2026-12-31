import {FC, useEffect, useEffectEvent} from 'react';
import {maybe, not} from '@ryandur/sand';
import {usePage} from '@page/pageWindow';
import {frameFacts, frameFactsChange, useFrameFacts, useFrameMessages} from '../../../frame';
import {numberPressedMessage, numberSaidMessage, pressedNumber} from '../../../pressedNumber';
import {NumberNote, SpokenWordsContext, spokenWords} from './NumberNote';
import {usePressedNumber} from '../usePressedNumber';

export const FrameNumberNote: FC = () => {
  const page = usePage();
  const {facts, dispatch} = useFrameFacts();
  const {pressed, addressedNumber, press} = usePressedNumber();
  const {load} = facts;

  useFrameMessages({
    load,
    hears: message => {
      numberPressedMessage.heard(message).map(pressing => pressing.map(number => {
        dispatch(frameFactsChange.numberHeld({held: number}));
        press(number);
      }));
      numberSaidMessage.heard(message)
        .map(said => dispatch(frameFactsChange.numberSaid({said: said.orElse(undefined)})));
    }
  });

  const tellFrame = useEffectEvent((framed: Window): void => {
    const number = addressedNumber();
    const drawnBehind = not(pressedNumber.alike(pressed, number));
    if (drawnBehind || pressedNumber.alike(number, frameFacts.numberHeldIn(facts))) return;
    framed.postMessage(numberPressedMessage.telling(number), page.origin);
    dispatch(frameFactsChange.numberHeld({held: number.orElse(undefined)}));
  });

  useEffect(() => {
    maybe(load).map(({framed}) => tellFrame(framed));
  }, [load, pressed]);

  return <SpokenWordsContext value={spokenWords.of(frameFacts.saidIn(facts))}><NumberNote/></SpokenWordsContext>;
};
