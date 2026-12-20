import {FC, SubmitEvent, useId} from 'react';
import {not} from '@ryandur/sand';
import {classes, useHydrated} from '@components';
import {clockFieldLook} from './clockFieldLook';
import {usePlayer} from './lichess';
import {useNewGame} from './useNewGame';

// no name on Lichess is longer, and WebKit refuses a page that rewrites its address a hundred times in thirty seconds
const longestName = 30;

type FriendFieldProps = {readonly form: string; readonly onEntered: () => void};

export const FriendField: FC<FriendFieldProps> = ({form, onEntered}) => {
  const id = useId();
  const {against, friend, forFriend} = useNewGame();
  const {signedInAs} = usePlayer();
  const mayChoose = useHydrated() && signedInAs().map(() => true).orElse(false) && against === 'friend';
  const entered = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault();
    onEntered();
  };
  const field = <>
    <label className="caption" htmlFor={id}>Friend</label>
    <input type="search" id={id} autoComplete="off" spellCheck={false} placeholder="Type a friend’s name"
      className={classes.of('friend-named', clockFieldLook)} maxLength={longestName}
      disabled={not(mayChoose)}
      value={friend} onChange={event => forFriend(event.currentTarget.value)}/>
  </>;
  return mayChoose
    ? <form className="new-game-friend" id={form} onSubmit={entered}>{field}</form>
    : <p className="new-game-friend">{field}</p>;
};
