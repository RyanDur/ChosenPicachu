import {FC, useEffect, useEffectEvent} from 'react';
import {maybe, not} from '@ryandur/sand';
import {usePage} from '@page/pageWindow';
import {frameReport, frameReportChange, useFrameReport} from '../../../frame';
import {numberPressedMessage, numberSaidMessage, PressedNumber, pressedNumber} from '../../../pressedNumber';
import {NumberNote, SpokenWordsContext, spokenWords} from './NumberNote';
import {usePressedNumber} from '../usePressedNumber';

export const FrameNumberNote: FC = () => {
  const page = usePage();
  const {report, dispatch} = useFrameReport();
  const {pressed, inTheAddress, press} = usePressedNumber();
  const {load} = report;

  const pressedInTheFrame = useEffectEvent((number: PressedNumber): void => {
    dispatch(frameReportChange.numberHeld({held: number}));
    press(number);
  });

  useEffect(() => maybe(load).map(({framed}) => {
    const hearing = ({source, origin, data}: MessageEvent): void => {
      if (source === framed && origin === page.origin) {
        numberPressedMessage.heard(data).map(pressed => pressed.map(pressedInTheFrame));
        numberSaidMessage.heard(data)
          .map(said => dispatch(frameReportChange.numberSaid({said: said.orElse(undefined)})));
      }
    };
    page.addEventListener('message', hearing);
    return () => page.removeEventListener('message', hearing);
  }).orElse(() => undefined), [load, page, dispatch]);

  const tellTheFrame = useEffectEvent((framed: Window): void => {
    const number = inTheAddress();
    const drawnBehind = not(pressedNumber.alike(pressed, number));
    if (drawnBehind || pressedNumber.alike(number, frameReport.numberHeldIn(report))) return;
    framed.postMessage(numberPressedMessage.telling(number), page.origin);
    dispatch(frameReportChange.numberHeld({held: number.orElse(undefined)}));
  });

  useEffect(() => {
    maybe(load).map(({framed}) => tellTheFrame(framed));
  }, [load, pressed]);

  return <SpokenWordsContext value={spokenWords.of(frameReport.saidIn(report))}><NumberNote/></SpokenWordsContext>;
};
