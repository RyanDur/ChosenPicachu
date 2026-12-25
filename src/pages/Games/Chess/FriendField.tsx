import {FC, SubmitEvent, useId} from 'react';
import {not} from '@ryandur/sand';
import {classes, useHydrated} from '@components';
import {clockFieldLook} from './clockFieldLook';
import {useListedFriends} from './friends';
import {playersOnLichess, usePlayer} from './lichess';
import {useNewGameFriend} from './newGameFriend';
import {useNewGame} from './useNewGame';

type FriendFieldProps = {readonly form: string; readonly onEntered: () => void};

export const FriendField: FC<FriendFieldProps> = ({form, onEntered}) => {
  const id = useId();
  const namesId = useId();
  const {names} = useListedFriends();
  const {against} = useNewGame();
  const {friend, types, leavesTheField} = useNewGameFriend();
  const {signedInAs} = usePlayer();
  const mayChoose = useHydrated() && signedInAs().map(() => true).orElse(false) && against === 'friend';
  const entered = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault();
    onEntered();
  };
  const field = <>
    <label className="caption" htmlFor={id}>Friend</label>
    <input type="search" id={id} list={namesId} autoComplete="off" spellCheck={false}
      placeholder="Type a friend’s name" className={classes.of('friend-named', clockFieldLook, 'ellipsis')}
      maxLength={playersOnLichess.longestName}
      required enterKeyHint="send" disabled={not(mayChoose)}
      value={friend} onChange={event => types(event.currentTarget.value)} onBlur={leavesTheField}/>
    <datalist id={namesId}>{names.map(name => <option key={name} value={name}/>)}</datalist>
  </>;
  return mayChoose
    ? <form className="new-game-friend" id={form} onSubmit={entered}>{field}</form>
    : <p className="new-game-friend">{field}</p>;
};
