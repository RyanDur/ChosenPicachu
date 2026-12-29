import {FC, SubmitEvent, useId} from 'react';
import {useChessGame} from '../Context';
import {useTheLine} from '../Context/followed';
import {useFocusHandedOn} from '../useFocusHandedOn';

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
      placeholder="Your message" className="line-typed club-field"
      value={typed} onChange={event => types(event.currentTarget.value)}/>
    <button type="submit" aria-disabled={sendWaits}
      className="send-line club-pressable smoked-while-disabled">
      Send</button>
    <output className="line-not-said paragraph muted-ink">{notSaid}</output>
  </form>;
};
