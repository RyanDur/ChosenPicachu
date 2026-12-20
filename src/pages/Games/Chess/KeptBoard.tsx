import {FC, useId} from 'react';
import {has, maybe} from '@ryandur/sand';
import {classes} from '@components';
import {CarriedLink} from '@navigation/carried-link';
import {timeLeftWritten} from './clock';
import {game} from './model';
import {useChessGame} from './Context';
import {BoardDiagram} from './BoardDiagram';
import {chessPlaces} from './chessPlaces';
import {copyings, useCopying} from './copying';
import {CopyToYourBoards} from './CopyToYourBoards';
import {gameSetUp} from './gameSetUp';
import {removals, useRemoval} from './removal';
import {RemovalQuestion} from './RemovalQuestion';
import {movesCounted} from './movesCounted';
import {standingLook} from './standingLook';

export const KeptBoard: FC = () => {
  const {id, kind, played, reading, timeLeft} = useChessGame();
  const turn = game.turn(played);
  const time = maybe(kind.clock)
    .map(clock => timeLeftWritten.onACard(clock, gameSetUp.sideTimedOnTheCard(kind, turn), timeLeft)).orElse('');
  const {removal, dispatch} = useRemoval();
  const {dispatch: dispatchCopying} = useCopying();
  const asksToRemove = (): void => {
    dispatchCopying(copyings.cleared());
    dispatch(removals.asked(id));
  };
  const ended = reading.hasEnded();
  const standingId = useId();
  const movesPlayedId = useId();
  const gameInWords = `${standingId} ${movesPlayedId}`;
  return <li className={classes.of('board-card club-outlined rounded-corners', ended ? 'club-settled' : 'card')}>
    <BoardDiagram className={gameSetUp.boardTurned(kind)}/>
    <h5 className="paragraph bold">{gameSetUp.title(kind)}</h5>
    <ul className="board-tags" aria-label="How this game was set up">
      {gameSetUp.tags(kind).map(tag =>
        <li key={tag} className="board-tag card club-outlined round-ended caption">{tag}</li>)}
    </ul>
    {ended
      ? <p className="paragraph bold" id={standingId}>{gameSetUp.said(kind, reading)}</p>
      : <p className="board-standing" id={standingId}>
        <span className={standingLook}>{gameSetUp.toMove(kind, turn)}</span>{
          has(time) && <> <span
            className="board-time card club-outlined rounded-corners caption steady-figures">{time}</span></>}
      </p>}
    <p className="caption" id={movesPlayedId}>{movesCounted.said(played.moves)} played.</p>
    {removals.asksAbout(removal, id) ? <RemovalQuestion/> : <section className="board-ways">
      <CarriedLink className={classes.of('board-link rounded-corners paragraph reachable',
        ended ? 'card hairline-outline attentive' : 'club-pressable bold')}
      to={chessPlaces.toGame(id)} leaving={chessPlaces.leftAtTheBoard}
      aria-describedby={gameInWords}>{ended ? 'Replay' : 'Continue'}</CarriedLink>
      <CopyToYourBoards aria-describedby={gameInWords}/>
      <button type="button" autoFocus={removals.wasKept(removal, id)} onClick={asksToRemove}
        aria-describedby={gameInWords}
        className="board-remover muted-ink underlined unfilled borderless rounded-corners paragraph attentive reachable">Remove</button>
    </section>}
  </li>;
};
