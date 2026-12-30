import {ComponentProps, FC, useState} from 'react';
import {has, maybe, nothing} from '@ryandur/sand';
import {modifierKeys} from '@components/modifierKeys';
import {useScoreSheet} from '../../../game/scoreSheet';
import {useGameReading} from '../../../game/gameReading';
import {useOpenGame} from '../../../game/openGame';
import {useShownMove} from '../../../game/shownMove';
import {useGameFocus} from '../../../game/gameFocus';
import {PlayedMove} from './PlayedMove';
import {useGameChat} from '../../../chat';
import {useMoveListRefs} from './useMoveListRefs';
import './MoveList.css';

type MoveAttributes = ComponentProps<typeof PlayedMove>;

type MoveText = {readonly words: string; readonly notation: string; readonly formal: string};

type Destination = (at: number, last: number) => number;

const destinations: Readonly<Partial<Record<string, Destination>>> = {
  ArrowLeft: at => at - 1,
  ArrowRight: at => at + 1,
  ArrowUp: at => at - 2,
  ArrowDown: at => at + 2,
  Home: () => 0,
  End: (_at, last) => last
};

const nameOf = ({words, notation}: MoveText): string => `${words}, ${notation}`;

export const MoveList: FC = () => {
  const {played: {moves}} = useOpenGame();
  const {at: moveShown, goTo} = useShownMove();
  const reading = useGameReading();
  const sheet = useScoreSheet();
  const {focusInMoves} = useGameFocus();
  const ended = reading.hasEnded();
  const newest = moves.length - 1;
  const stepsBack = moves.length - moveShown;
  const {list, head, row: rowRef} = useMoveListRefs(stepsBack, useGameChat().canBeRead);
  const moveShownsRow = Math.floor(Math.max(0, moveShown - 1) / 2);
  const [lastFocused, setLastFocused] = useState<{at: number; stepsBack: number}>();
  const stop = maybe(lastFocused)
    .mBind(focused => maybe(focused.stepsBack === stepsBack && focused.at <= newest ? focused.at : undefined))
    .orElse(Math.max(0, moveShown - 1));
  const setStop = (at: number): void => setLastFocused({at, stepsBack});
  const moveAt = (at: number, move: MoveText): MoveAttributes => ({
    title: move.formal,
    tabIndex: stop === at ? 0 : -1,
    autoFocus: focusInMoves.on(at).isArriving(),
    'aria-label': ended ? `Go to move ${at + 1}, ${nameOf(move)}` : nameOf(move),
    'aria-current': moveShown === at + 1 ? 'step' : undefined,
    onClick: () => goTo(at + 1),
    onKeyDown: event => {
      (modifierKeys.isBrowserShortcut(event) ? nothing() : maybe(destinations[event.key])).map(destination => {
        event.preventDefault();
        const to = destination(at, newest);
        if (to !== at && to >= 0 && to <= newest) {
          focusInMoves.sends(to);
        }
      });
    }
  });
  return <section ref={list} className="move-list club-outlined focus-ringed" aria-label="Moves so far"
    tabIndex={has(moves) ? undefined : 0} onFocus={focusInMoves.cameIn}>
    <table className="moves-written paragraph">
      <thead>
        <tr>
          <th ref={head} scope="col" className="moves-head card club-ruled-below caption"><span className="off-screen">move</span></th>
          <th scope="col" className="moves-head card club-ruled-below caption">White</th>
          <th scope="col" className="moves-head card club-ruled-below caption">Black</th>
        </tr>
      </thead>
      <tbody className="moves-listed">
        {sheet.rows.map(({moveNumber, white, whenBlackMoved}, row) => {
          const whiteAt = row * 2;
          const blackAt = whiteAt + 1;
          return <tr key={moveNumber} ref={row === moveShownsRow ? rowRef : undefined}>
            <th scope="row" className="move-number muted-ink">{moveNumber}</th>
            <td className="move-written" onFocus={() => setStop(whiteAt)}>
              <PlayedMove key={focusInMoves.on(whiteAt).focusKey()} {...moveAt(whiteAt, white)}>
                {white.notation}
              </PlayedMove>
            </td>
            <td className="move-written" onFocus={() => setStop(blackAt)}>
              {whenBlackMoved(black =>
                <PlayedMove key={focusInMoves.on(blackAt).focusKey()} {...moveAt(blackAt, black)}>
                  {black.notation}
                </PlayedMove>)}
            </td>
          </tr>;
        })}
      </tbody>
    </table>
  </section>;
};
