import {FC, useId} from 'react';
import {classes} from '@components';
import {unions} from '@components/unions';
import {CarriedLink} from '@navigation/carried-link';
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
import {turnedBoard} from './turnedBoard';

export const KeptBoard: FC = () => {
  const {id, kind, played, reading} = useChessGame();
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
    <BoardDiagram className={unions.someCaseOf(kind, 'type', {
      computer: ({side}): string => turnedBoard.withAtTheBottom(side)
    }).orElse(undefined)}/>
    <h5 className="paragraph bold">{gameSetUp.title(kind)}</h5>
    <ul className="board-tags" aria-label="How this game was set up">
      {gameSetUp.tags(kind).map(tag =>
        <li key={tag} className="board-tag card club-outlined round-ended caption">{tag}</li>)}
    </ul>
    {ended
      ? <p className="paragraph bold" id={standingId}>{reading.said()}</p>
      : <p className={standingLook} id={standingId}>{gameSetUp.toMove(kind, game.turn(played))}</p>}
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
