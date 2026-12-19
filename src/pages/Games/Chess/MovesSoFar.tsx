import {FC, KeyboardEvent, useMemo, useState} from 'react';
import {has, maybe, nothing} from '@ryandur/sand';
import {modifiers} from '@components';
import {scoreSheet} from './model';
import {useChessGame} from './Context';
import {PlayedMove} from './PlayedMove';
import './MovesSoFar.css';

type Destination = (at: number, last: number) => number;

const destinations: Readonly<Partial<Record<string, Destination>>> = {
  ArrowLeft: at => at - 1,
  ArrowRight: at => at + 1,
  ArrowUp: at => at - 2,
  ArrowDown: at => at + 2,
  Home: () => 0,
  End: (_at, last) => last
};

const nameOf = ({words, notation}: {words: string; notation: string}): string => `${words}, ${notation}`;

export const MovesSoFar: FC = () => {
  const {played: {moves}} = useChessGame();
  const rows = useMemo(() => scoreSheet.rowsOf(moves), [moves]);
  const newest = moves.length - 1;
  const [lastFocused, setLastFocused] = useState<number>();
  const stop = maybe(lastFocused).mBind(at => maybe(at <= newest ? at : undefined)).orElse(newest);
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
        {rows.map(({moveNumber, white, whenBlackMoved}, row) => {
          const whiteAt = row * 2;
          const blackAt = whiteAt + 1;
          return <tr key={moveNumber}>
            <th scope="row" className="move-number muted-ink">{moveNumber}</th>
            <td className="move-written" onFocus={() => setLastFocused(whiteAt)}>
              <PlayedMove aria-label={nameOf(white)} title={white.formal}
                tabIndex={stop === whiteAt ? 0 : -1}>{white.notation}</PlayedMove>
            </td>
            <td className="move-written" onFocus={() => setLastFocused(blackAt)}>
              {whenBlackMoved(black => <PlayedMove aria-label={nameOf(black)} title={black.formal}
                tabIndex={stop === blackAt ? 0 : -1}>{black.notation}</PlayedMove>)}
            </td>
          </tr>;
        })}
      </tbody>
    </table>
  </section>;
};
