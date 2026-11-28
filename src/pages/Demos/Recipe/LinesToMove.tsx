import {MouseEvent} from 'react';
import {maybe, not} from '@ryandur/sand';
import {classNames, useHydrated} from '@components';
import {InkedLines} from './InkedLines';
import {Line} from './sample';
import {writtenForThisPage} from './written-for-this-page';
import './LinesToMove.css';

export type Way = 'up' | 'down';

type Props<Key extends string> = {
  order: readonly Key[];
  names: Record<Key, string>;
  lineOf: (key: Key) => Line;
  after: readonly Line[];
  onMoved: (key: Key, way: Way) => void;
};

const focusOn = (element: HTMLElement): void => element.focus();

const otherArrowBeside = (pressed: HTMLElement): void => {
  maybe(pressed.closest('li'))
    .mBind(line => maybe([...line.querySelectorAll('button')].find(arrow => arrow !== pressed)))
    .map(focusOn);
};

export const LinesToMove = <Key extends string>({order, names, lineOf, after, onMoved}: Props<Key>) => {
  const hydrated = useHydrated();
  const last = order.length - 1;
  const reachesAnEnd = (at: number, way: Way): boolean => way === 'up' ? at === 1 : at === last - 1;
  const moves = (card: Key, at: number, way: Way) => (event: MouseEvent<HTMLButtonElement>): void => {
    if (reachesAnEnd(at, way)) otherArrowBeside(event.currentTarget);
    onMoved(card, way);
  };
  return <figure className="sample">
    <section className="snippet lines-to-move code-paper-filled code-ink listing rounded-corners">
      <span className="lang caption uppercase comment-ink" aria-hidden="true">HTML · Move a line up or down</span>
      <ol className="lines">
        {order.map((card, at) => <li key={card} className="line-to-move">
          {/* Safari's plain Tab skips a button with no tabindex written. */}
          <button type="button" tabIndex={0} disabled={not(hydrated)} aria-label={`Move the ${names[card]} line up`}
            className={classNames('arrow code-paper-filled code-ink focus-ringed hairline-outline rounded-corners reachable smoked-while-disabled',
              at === 0 && 'at-an-end')}
            onClick={moves(card, at, 'up')}>↑</button>
          <button type="button" tabIndex={0} disabled={not(hydrated)} aria-label={`Move the ${names[card]} line down`}
            className={classNames('arrow code-paper-filled code-ink focus-ringed hairline-outline rounded-corners reachable smoked-while-disabled',
              at === last && 'at-an-end')}
            onClick={moves(card, at, 'down')}>↓</button>
          <code className="monospaced"><InkedLines label="HTML" lines={[lineOf(card)]}/></code>
        </li>)}
        {after.map((line, at) => <li key={at} className="line-to-move">
          <code className="past-the-arrows monospaced"><InkedLines label="HTML" lines={[line]}/></code>
        </li>)}
      </ol>
    </section>
    <figcaption className="sources caption ink">{writtenForThisPage}</figcaption>
  </figure>;
};
