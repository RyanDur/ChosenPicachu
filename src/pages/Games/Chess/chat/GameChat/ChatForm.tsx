import {FC, SubmitEvent, useId} from 'react';
import {useGameFocus} from '../../game/gameFocus';
import {useChatDraft} from '../../game/followedGame';
import {useFocusHandoff} from '../../keyboardFocus';

// Lichess turns a longer line away (Line.textMaxSize, lichess-org/lila)
const longestLine = 140;

export const ChatForm: FC = () => {
  const id = useId();
  const {chatHeading} = useGameFocus();
  const {watched} = useFocusHandoff(chatHeading.takesFocus);
  const {typed, sendWaits, notSaid, types, says} = useChatDraft();
  const sends = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault();
    says();
  };
  return <form className="chat-form" onSubmit={sends} {...watched}>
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
