import {ButtonHTMLAttributes, FC, KeyboardEvent, useState} from 'react';
import {has, maybe, nothing} from '@ryandur/sand';
import {modifiers} from '@components';
import {useChessGame} from './Context';
import {PlayedMove} from './PlayedMove';
import './MovesSoFar.css';

type MoveAttributes = ButtonHTMLAttributes<HTMLButtonElement>;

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
  const {played: {moves}, reading, sheet, moveShown, goTo} = useChessGame();
  const ended = reading.hasEnded();
  const newest = moves.length - 1;
  const stepsBack = moves.length - moveShown;
  const [lastFocused, setLastFocused] = useState<{at: number; stepsBack: number}>();
  const stop = maybe(lastFocused)
    .mBind(focused => maybe(focused.stepsBack === stepsBack && focused.at <= newest ? focused.at : undefined))
    .orElse(Math.max(0, moveShown - 1));
  const setStop = (at: number): void => setLastFocused({at, stepsBack});
  const moveAt = (at: number, move: MoveSaid): MoveAttributes => ({
    title: move.formal,
    tabIndex: stop === at ? 0 : -1,
    'aria-label': ended ? `Go to move ${at + 1}, ${nameOf(move)}` : nameOf(move),
    'aria-current': (ended && moveShown === at + 1) || undefined,
    onClick: () => goTo(at + 1)
  });
  const keyPressed = (event: KeyboardEvent<HTMLTableSectionElement>): void => {
    (modifiers.leftToTheBrowser(event) ? nothing() : maybe(destinations[event.key])).map(destination => {
      event.preventDefault();
      maybe(event.currentTarget.querySelectorAll('button')[destination(stop, newest)]).map(move => move.focus());
    });
  };
  return <section className="moves-so-far club-outlined focus-ringed" aria-label="Moves so far"
    tabIndex={has(moves) ? undefined : 0}>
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
              <PlayedMove {...moveAt(whiteAt, white)}>{white.notation}</PlayedMove>
            </td>
            <td className="move-written" onFocus={() => setStop(blackAt)}>
              {whenBlackMoved(black => <PlayedMove {...moveAt(blackAt, black)}>{black.notation}</PlayedMove>)}
            </td>
          </tr>;
        })}
      </tbody>
    </table>
  </section>;
};
