import {FC} from 'react';
import {not} from '@ryandur/sand';
import {classes, useHydrated} from '@components';
import {InkedLines, writtenForThisPage} from '../Recipe';
import {Card, Way} from './pile-lines';
import {pileCode} from './pile-code';
import {usePile} from './usePile';
import {pileSteps} from './pile-steps';
import {useFocusHandOff} from '../useFocusHandOff';
import '../Snippet.css';
import './PileLines.css';

export const PileLines: FC = () => {
  const {step, raised, cardLines, moveLine} = usePile();
  const hydrated = useHydrated();
  const arrows = useFocusHandOff();
  const last = cardLines.length - 1;
  const reachesAnEnd = (at: number, way: Way): boolean => way === 'up' ? at === 1 : at === last - 1;
  const arrowOf = (card: Card, way: Way): string => `${card} ${way}`;
  const moves = (card: Card, at: number, way: Way) => (): void => {
    if (reachesAnEnd(at, way)) arrows.handTo(arrowOf(card, way === 'up' ? 'down' : 'up'));
    moveLine(card, way);
  };
  return <figure className="sample">
    <section className="snippet pile-lines code-paper-filled code-ink listing rounded-corners">
      <span className="lang caption uppercase comment-ink" aria-hidden="true">
        HTML · Move a line up or down</span>
      <ol className="lines">
        {cardLines.map((card, at) => <li key={card} className="line-to-move">
          {/* Safari's plain Tab skips a button with no tabindex written. */}
          <button key={arrows.keyOf(arrowOf(card, 'up'))} autoFocus={arrows.takes(arrowOf(card, 'up'))} type="button"
            tabIndex={0} disabled={not(hydrated)} aria-label={`Move the ${pileCode.names[card]} line up`}
            className={classes.of('arrow code-paper-filled code-ink focus-ringed hairline-outline rounded-corners reachable smoked-while-disabled',
              at === 0 && 'at-an-end')}
            onClick={moves(card, at, 'up')}>↑</button>
          <button key={arrows.keyOf(arrowOf(card, 'down'))} autoFocus={arrows.takes(arrowOf(card, 'down'))} type="button"
            tabIndex={0} disabled={not(hydrated)} aria-label={`Move the ${pileCode.names[card]} line down`}
            className={classes.of('arrow code-paper-filled code-ink focus-ringed hairline-outline rounded-corners reachable smoked-while-disabled',
              at === last && 'at-an-end')}
            onClick={moves(card, at, 'down')}>↓</button>
          <code className="code-beside-the-arrows monospaced"><InkedLines label="HTML" lines={[pileCode.lineOf(step, raised, card)]}/></code>
        </li>)}
        {pileCode.linesAfterTheCards(step).map((line, at) => <li key={at} className="line-to-move">
          <code className="past-the-arrows monospaced"><InkedLines label="HTML" lines={[line]}/></code>
        </li>)}
      </ol>
    </section>
    {not(pileSteps.flowing(step)) && <figcaption className="sources caption ink">{writtenForThisPage}</figcaption>}
  </figure>;
};
