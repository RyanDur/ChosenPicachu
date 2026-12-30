import {FC} from 'react';
import {not} from '@ryandur/sand';
import {PillGlider} from '@components/PillGlider';
import {classes, useHydration} from '@components';
import {settingValues, RaisedCard} from '../../../readerSettings';
import {Exhibit} from '../../../Exhibit';
import {usePileCards} from './usePileCards';
import {useRaisedCard} from './useRaisedCard';
import './PaintOrderExhibit.css';

const words: Record<RaisedCard, string> = {none: 'None', first: 'First', second: 'Second', third: 'Third'};
const cardsToRaise = settingValues.raisedCards.map(value => ({words: words[value], value}));

export const PaintOrderExhibit: FC = () => {
  const {raised, raise} = useRaisedCard();
  const {isCollapsed, expand, collapse} = usePileCards();
  const hydrated = useHydration();
  const pileCardClasses = (card: RaisedCard) => classes.of('pile-card card rounded-corners floating', isCollapsed && 'closed', raised === card && 'raised');

  return <Exhibit name="The pile">
    <figure className="paint-order field">
      <button type="button" className="button primary" aria-expanded={not(isCollapsed)} aria-controls="z-index-pile"
        disabled={not(hydrated)} onClick={isCollapsed ? expand : collapse}>{isCollapsed ? 'Expand' : 'Collapse'}</button>
      <fieldset>
        <legend className="off-screen">card raised</legend>
        <PillGlider name="card-raised" choices={cardsToRaise} chosen={raised} onChosen={raise}/>
      </fieldset>
      <ol id="z-index-pile" className="demo-container">
        <li className={pileCardClasses('first')}>First</li>
        <li className={pileCardClasses('second')}>Second</li>
        <li className={pileCardClasses('third')}>Third</li>
      </ol>
    </figure>
    <p className="paragraph">
      <strong className="bold">The pile.</strong> Raise a card over the others with the pills above it.
    </p>
  </Exhibit>;
};
