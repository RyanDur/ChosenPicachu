import {FC, MouseEvent} from 'react';
import {maybe, not} from '@ryandur/sand';
import {classes, useHydrated} from '@components';
import {InkedLines, writtenForThisPage} from '../Recipe';
import {Card, Way} from './pile-lines';
import {pileCode} from './pile-code';
import {usePile} from './usePile';
import {pileSteps} from './pile-steps';
import '../Snippet.css';
import './PileLines.css';

const focusOn = (element: HTMLElement): void => element.focus();

const focusTheOtherArrowBeside = (pressed: HTMLElement): void => {
  maybe(pressed.closest('li'))
    .mBind(line => maybe([...line.querySelectorAll('button')].find(arrow => arrow !== pressed)))
    .map(focusOn);
};

export const PileLines: FC = () => {
  const {step, raised, cardLines, moveLine} = usePile();
  const hydrated = useHydrated();
  const last = cardLines.length - 1;
  const reachesAnEnd = (at: number, way: Way): boolean => way === 'up' ? at === 1 : at === last - 1;
  const moves = (card: Card, at: number, way: Way) => (event: MouseEvent<HTMLButtonElement>): void => {
    if (reachesAnEnd(at, way)) focusTheOtherArrowBeside(event.currentTarget);
    moveLine(card, way);
  };
  return <figure className="sample">
    <section className="snippet pile-lines code-paper-filled code-ink listing rounded-corners">
      <span className="lang caption uppercase comment-ink" aria-hidden="true">
        HTML · Move a line up or down</span>
      <ol className="lines">
        {cardLines.map((card, at) => <li key={card} className="line-to-move">
          {/* Safari's plain Tab skips a button with no tabindex written. */}
          <button type="button" tabIndex={0} disabled={not(hydrated)} aria-label={`Move the ${pileCode.names[card]} line up`}
            className={classes.of('arrow code-paper-filled code-ink focus-ringed hairline-outline rounded-corners reachable smoked-while-disabled',
              at === 0 && 'at-an-end')}
            onClick={moves(card, at, 'up')}>↑</button>
          <button type="button" tabIndex={0} disabled={not(hydrated)} aria-label={`Move the ${pileCode.names[card]} line down`}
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
