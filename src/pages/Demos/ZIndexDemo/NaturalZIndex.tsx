import {FC} from 'react';
import {not} from '@ryandur/sand';
import {PillGlider} from '@components/PillGlider';
import {classes, useHydrated} from '@components';
import {inOrder, RaisedCard} from '../ReaderSettings';
import {Exhibit, ExhibitFoot} from '../Exhibit';
import {usePileCards} from './usePileCards';
import {useRaisedCard} from './useRaisedCard';
import './ZIndexDemo.css';

const words: Record<RaisedCard, string> = {none: 'None', first: 'First', second: 'Second', third: 'Third'};
const cardsToRaise = inOrder.raisedCards.map(value => ({words: words[value], value}));

export const NaturalZIndex: FC = () => {
  const {raised, raise} = useRaisedCard();
  const {isCollapsed, expand, collapse} = usePileCards();
  const hydrated = useHydrated();
  const pileCardClasses = (card: RaisedCard) => classes.of('pile-card card rounded-corners floating', isCollapsed && 'closed', raised === card && 'raised');

  return <Exhibit name="The pile">
    <figure className="natural-z-index field">
      <button type="button" className="button primary" aria-expanded={not(isCollapsed)} aria-controls="z-index-pile"
        disabled={not(hydrated)} onClick={isCollapsed ? expand : collapse}>{isCollapsed ? 'Expand' : 'Collapse'}</button>
      <PillGlider label="card raised" name="card-raised" choices={cardsToRaise} chosen={raised} onChosen={raise} wraps/>
      <ol id="z-index-pile" className="demo-container">
        <li className={pileCardClasses('first')}>First</li>
        <li className={pileCardClasses('second')}>Second</li>
        <li className={pileCardClasses('third')}>Third</li>
      </ol>
    </figure>
    <ExhibitFoot>
      <strong className="bold">The pile.</strong> Raise a card over the others with the pills above it.
    </ExhibitFoot>
  </Exhibit>;
};
