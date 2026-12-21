import {FC, useId} from 'react';
import {has, not} from '@ryandur/sand';
import {classes} from '@components';
import {CarriedLink} from '@navigation/carried-link';
import {useStillGame} from './Context';
import {BoardDiagram} from './BoardDiagram';
import {boardTagLook} from './boardTagLook';
import {chessPlaces} from './chessPlaces';
import {copyings, useCopying} from './copying';
import {CopyToYourBoards} from './CopyToYourBoards';
import {gameSetUp} from './gameSetUp';
import {useOnlineGames} from './online';
import {removals, useRemoval} from './removal';
import {RemovalQuestion} from './RemovalQuestion';
import {movesCounted} from './movesCounted';
import {standingLook} from './standingLook';

export const KeptBoard: FC = () => {
  const {id, kind, tags, movesPlayed, hasEnded, said, timeLeftSaid} = useStillGame();
  const isRemovable = not(useOnlineGames().mayBeListed(id, kind));
  const {removal, dispatch} = useRemoval();
  const {dispatch: dispatchCopying} = useCopying();
  const asksToRemove = (): void => {
    dispatchCopying(copyings.cleared());
    dispatch(removals.asked({id}));
  };
  const standingId = useId();
  const movesPlayedId = useId();
  const gameInWords = `${standingId} ${movesPlayedId}`;
  return <li className={classes.of('board-card club-outlined rounded-corners', hasEnded ? 'club-settled' : 'card')}>
    <BoardDiagram className={gameSetUp.boardTurned(kind)}/>
    <h5 className="board-title paragraph bold">{gameSetUp.title(kind)}</h5>
    <ul className="board-tags" aria-label="How this game was set up">
      {tags.map(tag =>
        <li key={tag} className={boardTagLook}>{tag}</li>)}
    </ul>
    {hasEnded
      ? <p className="board-result paragraph bold" id={standingId}>{said}</p>
      : <p className="board-standing" id={standingId}>
        <span className={classes.of('board-turn', standingLook)}>{said}</span>{
          has(timeLeftSaid) && <> <span
            className="board-time card club-outlined rounded-corners caption steady-figures">{timeLeftSaid}</span></>}
      </p>}
    <p className="board-moves caption" id={movesPlayedId}>{movesCounted.said(movesPlayed)} played.</p>
    {isRemovable && removals.asksAbout(removal, id) ? <RemovalQuestion/> : <section className="board-ways">
      <CarriedLink className={classes.of('board-link rounded-corners paragraph reachable',
        hasEnded ? 'card hairline-outline attentive' : 'club-pressable bold')}
      to={chessPlaces.toGame(id)} leaving={chessPlaces.leftAtTheBoard}
      aria-describedby={gameInWords}>{hasEnded ? 'Replay' : 'Continue'}</CarriedLink>
      <CopyToYourBoards aria-describedby={gameInWords}/>
      {isRemovable && <button type="button" autoFocus={removals.wasKept(removal, id)} onClick={asksToRemove}
        aria-describedby={gameInWords}
        className="board-remover muted-ink underlined unfilled borderless rounded-corners paragraph attentive reachable">Remove</button>}
    </section>}
  </li>;
};
