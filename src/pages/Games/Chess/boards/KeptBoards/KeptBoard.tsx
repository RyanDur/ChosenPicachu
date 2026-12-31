import {FC, useId} from 'react';
import {not} from '@ryandur/sand';
import {classes} from '@components';
import {CarriedLink} from '@navigation/carriedLink';
import {useStillGame} from '../../game/stillGame';
import {BoardDiagram} from '../../BoardDiagram';
import {chessPlaces} from '../../chessAddress';
import {gameCopies, useGameCopy} from '../gameCopy';
import {BoardCopy} from './BoardCopy';
import {BoardStanding} from './BoardStanding';
import {gameKind} from '../../gameKind';
import {gameWords} from '../../gameWords';
import {useOnlineGames} from '../../onlineGames';
import {removals, useRemoval} from '../removal';
import {RemovalQuestion} from './RemovalQuestion';
import {moveCount} from '../../moveCount';

export const KeptBoard: FC = () => {
  const {id, kind, tags, movesPlayed, hasEnded} = useStillGame();
  const isRemovable = not(useOnlineGames().mayBeListed(id, kind));
  const {removal, dispatch} = useRemoval();
  const {dispatch: dispatchGameCopy} = useGameCopy();
  const asksToRemove = (): void => {
    dispatchGameCopy(gameCopies.removalAsked());
    dispatch(removals.asked({id}));
  };
  const standingId = useId();
  const movesPlayedId = useId();
  const gameInWords = `${standingId} ${movesPlayedId}`;
  return <li className={classes.of('board-card club-outlined rounded-corners', hasEnded ? 'club-settled' : 'card')}>
    <BoardDiagram bottomSide={gameKind.playersSide(kind).orElse(undefined)}/>
    <h5 className="board-title paragraph bold">{gameWords.title(kind)}</h5>
    <ul className="board-tags" aria-label="How this game was set up">
      {tags.map(tag =>
        <li key={tag} className="board-tag club-tagged">{tag}</li>)}
    </ul>
    <BoardStanding id={standingId}/>
    <p className="board-moves caption" id={movesPlayedId}>{moveCount.said(movesPlayed)} played.</p>
    {isRemovable && removals.asksAbout(removal, id) ? <RemovalQuestion/> : <section className="board-ways">
      <CarriedLink className={classes.of('board-link rounded-corners paragraph reachable',
        hasEnded ? 'card hairline-outline attentive' : 'club-pressable')}
      to={chessPlaces.toGame(id)} leaving={chessPlaces.namesDroppedAtBoard}
      aria-describedby={gameInWords}>{hasEnded ? 'Replay' : 'Continue'}</CarriedLink>
      <BoardCopy aria-describedby={gameInWords}/>
      {isRemovable && <button type="button" autoFocus={removals.wasKept(removal, id)} onClick={asksToRemove}
        aria-describedby={gameInWords}
        className="board-remover muted-ink underlined unfilled borderless rounded-corners paragraph attentive reachable">Remove</button>}
    </section>}
  </li>;
};
