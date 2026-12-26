import {FC, SubmitEvent, useId} from 'react';
import {classes} from '@components';
import {clockFieldLook} from './clockFieldLook';
import {useChessGame, useTheLine} from './Context';
import {useFocusHandedOn} from './useFocusHandedOn';

// Lichess turns a longer line away (Line.textMaxSize, lichess-org/lila)
const longestLine = 140;

export const SayToOpponent: FC = () => {
  const id = useId();
  const {chatHeading} = useChessGame();
  const {watched} = useFocusHandedOn(chatHeading.takesTheFocus);
  const {typed, sendWaits, notSaid, types, says} = useTheLine();
  const sends = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault();
    says();
  };
  return <form className="say-to-opponent" onSubmit={sends} {...watched}>
    <label className="off-screen" htmlFor={id}>Your message</label>
    <input type="text" id={id} required maxLength={longestLine} autoComplete="off" enterKeyHint="send"
      placeholder="Your message" className={classes.of('line-typed', clockFieldLook)}
      value={typed} onChange={event => types(event.currentTarget.value)}/>
    <button type="submit" aria-disabled={sendWaits}
      className="send-line club-pressable smoked-while-disabled borderless rounded-corners paragraph bold reachable">
      Send</button>
    <output className="line-not-said paragraph muted-ink">{notSaid}</output>
  </form>;
};
