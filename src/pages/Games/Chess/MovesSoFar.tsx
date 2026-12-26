import {ComponentProps, FC, KeyboardEvent, useState} from 'react';
import {has, maybe, Maybe, nothing} from '@ryandur/sand';
import {classes, modifiers} from '@components';
import {useChessGame} from './Context';
import {PlayedMove} from './PlayedMove';
import './MovesSoFar.css';

type MoveAttributes = ComponentProps<typeof PlayedMove>;

type MoveSaid = {readonly words: string; readonly notation: string; readonly formal: string};

type Destination = (at: number, last: number) => number;

const destinations: Readonly<Partial<Record<string, Destination>>> = {
  ArrowLeft: at => at - 1,
  ArrowRight: at => at + 1,
  ArrowUp: at => at - 2,
  ArrowDown: at => at + 2,
  Home: () => 0,
  End: (_at, last) => last
};

const nameOf = ({words, notation}: MoveSaid): string => `${words}, ${notation}`;

export const MovesSoFar: FC = () => {
  const {played: {moves}, reading, sheet, moveShown, goTo, listOfMoves} = useChessGame();
  const ended = reading.hasEnded();
  const newest = moves.length - 1;
  const stepsBack = moves.length - moveShown;
  const [lastFocused, setLastFocused] = useState<{at: number; stepsBack: number}>();
  const [sentTo, setSentTo] = useState<{at: number; times: number}>();
  const stop = maybe(lastFocused)
    .mBind(focused => maybe(focused.stepsBack === stepsBack && focused.at <= newest ? focused.at : undefined))
    .orElse(Math.max(0, moveShown - 1));
  const setStop = (at: number): void => setLastFocused({at, stepsBack});
  const sentAt = (at: number): Maybe<number> =>
    maybe(sentTo).mBind(sent => maybe(sent.at === at ? sent.times : undefined));
  const moveAt = (at: number, move: MoveSaid): MoveAttributes => ({
    title: move.formal,
    tabIndex: stop === at ? 0 : -1,
    autoFocus: sentAt(at).map(() => true).orElse(false),
    'aria-label': ended ? `Go to move ${at + 1}, ${nameOf(move)}` : nameOf(move),
    'aria-current': moveShown === at + 1 ? 'step' : undefined,
    marked: ended && moveShown === at + 1,
    onClick: () => goTo(at + 1)
  });
  const keyOf = (at: number): string => sentAt(at).map(times => `move sent ${times}`).orElse('move');
  const keyPressed = (event: KeyboardEvent<HTMLTableSectionElement>): void => {
    (modifiers.leftToTheBrowser(event) ? nothing() : maybe(destinations[event.key])).map(destination => {
      event.preventDefault();
      const at = destination(stop, newest);
      if (at !== stop && at >= 0 && at <= newest) {
        setSentTo({at, times: maybe(sentTo).map(({times}) => times).orElse(0) + 1});
      }
    });
  };
  return <section className={classes.of('moves-so-far club-outlined focus-ringed', listOfMoves.isFollowing ? 'following' : '')}
    aria-label="Moves so far" tabIndex={has(moves) ? undefined : 0} onPointerOver={listOfMoves.endsTheFollow}
    onPointerDown={listOfMoves.endsTheFollow} onWheel={listOfMoves.endsTheFollow} onKeyDown={listOfMoves.endsTheFollow}
    onFocus={listOfMoves.endsTheFollow}>
    <table className="moves-written paragraph">
      <thead>
        <tr>
          <th scope="col" className="moves-head card club-ruled-below caption"><span className="off-screen">move</span></th>
          <th scope="col" className="moves-head card club-ruled-below caption">White</th>
          <th scope="col" className="moves-head card club-ruled-below caption">Black</th>
        </tr>
      </thead>
      <tbody className="moves-listed" onKeyDown={keyPressed}>
        {sheet.rows.map(({moveNumber, white, whenBlackMoved}, row) => {
          const whiteAt = row * 2;
          const blackAt = whiteAt + 1;
          return <tr key={moveNumber}>
            <th scope="row" className="move-number muted-ink">{moveNumber}</th>
            <td className="move-written" onFocus={() => setStop(whiteAt)}>
              <PlayedMove key={keyOf(whiteAt)} {...moveAt(whiteAt, white)}>{white.notation}</PlayedMove>
            </td>
            <td className="move-written" onFocus={() => setStop(blackAt)}>
              {whenBlackMoved(black =>
                <PlayedMove key={keyOf(blackAt)} {...moveAt(blackAt, black)}>{black.notation}</PlayedMove>)}
            </td>
          </tr>;
        })}
      </tbody>
    </table>
  </section>;
};
