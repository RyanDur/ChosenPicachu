import {FC, SubmitEvent, useEffect, useEffectEvent, useId} from 'react';
import {has, not} from '@ryandur/sand';
import {classes, useHydrated} from '@components';
import {useChallenge} from './challenging';
import {clockFieldLook} from './clockFieldLook';
import {useListedFriends} from './friends';
import {playersOnLichess, usePlayer} from './lichess';
import {useAgainst, useNewGameFriend} from './newGameFriend';
import {useNewGame} from './useNewGame';

type FriendFieldProps = {readonly form: string; readonly onEntered: () => void};

export const FriendField: FC<FriendFieldProps> = ({form, onEntered}) => {
  const id = useId();
  const namesId = useId();
  const signInFirstId = useId();
  const {names} = useListedFriends();
  const {players} = useNewGame();
  const {friend, types, leavesTheField} = useNewGameFriend();
  const {choosesAnotherGame} = useChallenge();
  const {signedInAs} = usePlayer();
  const against = useAgainst();
  const isHydrated = useHydrated();
  const isSignedIn = isHydrated && signedInAs().map(() => true).orElse(false);
  const isSignedOut = isHydrated && not(isSignedIn);
  const needsSigningIn = isSignedOut && against === 'someoneHere';
  const isOpen = players === '2' && (isSignedIn || has(friend));
  const isSendable = isSignedIn && against === 'friend';
  const entered = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault();
    onEntered();
  };
  const isNamed = has(friend.trim());
  const letsTheChallengeGo = useEffectEvent(choosesAnotherGame);
  useEffect(() => {
    if (not(isNamed)) letsTheChallengeGo();
  }, [isNamed]);
  const field = <>
    <label className="friend-label caption" htmlFor={id}>Friend</label>
    {needsSigningIn && <span className="caption muted-ink" id={signInFirstId}>Playing online needs you signed
      in.</span>}
    <input type="search" id={id} list={namesId} autoComplete="off" spellCheck={false}
      placeholder="Type a friend’s name" className={classes.of('friend-named', clockFieldLook, 'ellipsis')}
      maxLength={playersOnLichess.longestName}
      required={against === 'friend'} enterKeyHint={isSendable ? 'send' : undefined}
      readOnly={not(isOpen)} aria-disabled={not(isOpen)}
      form={isSendable ? form : undefined}
      aria-describedby={needsSigningIn ? signInFirstId : undefined}
      value={friend} onChange={event => types(event.currentTarget.value)}
      onBlur={leavesTheField}/>
    <datalist id={namesId}>{names.map(name => <option key={name} value={name}/>)}</datalist>
  </>;
  return <>
    <p className="new-game-friend">{field}</p>
    {isSendable && <form id={form} hidden onSubmit={entered}/>}
  </>;
};
