import {useLocation} from 'react-router';
import {Maybe, maybe, nothing} from '@ryandur/sand';
import {useHydration} from '@components';
import * as schema from 'schemawax';
import {useDecodedSearchParams} from '@navigation/searchParams';
import {RaisedCard} from '../../readerSettings';
import {Card, CardLines, pileOrder, Way} from './pileOrder';
import {pileCode} from './pileCode';
import {Step} from './pileSteps';
import {raisedCardChoice} from '../raisedCardChoice';

const movedLine = schema.object({required: {moved: schema.literalUnion('first', 'second', 'third')}});

const places = ['first', 'second', 'third'];
const landingSentence = (cardLines: CardLines) => (card: Card): string =>
  `${pileCode.names[card]}’s line is now ${places[cardLines.indexOf(card)]} of three. `;

type Pile = {
  step: Step;
  chosen: RaisedCard;
  raised: RaisedCard;
  cardLines: CardLines;
  landingSaid: string;
  chooseStep: (next: Step) => void;
  raise: (card: RaisedCard) => void;
  moveLine: (card: Card, way: Way) => void;
};

export const usePile = (): Pile => {
  const {
    'demos-pile': pile, 'demos-raised': chosen, 'demos-lines': written, keep, without
  } = useDecodedSearchParams(
    {
      'demos-pile': schema.literalUnion('block', 'inline', 'overlap', 'z-index'),
      ...raisedCardChoice.decoders,
      'demos-lines': schema.string
    },
    raisedCardChoice.defaults);
  const step = pile ?? (chosen === 'none' ? 'block' : 'z-index');
  const cardLines = pileOrder.of(written);
  const {state} = useLocation();
  const hydrated = useHydration();
  const moved: Maybe<Card> = hydrated ? maybe(movedLine.decode(state)).map(({moved: card}) => card) : nothing();
  return {
    step,
    chosen,
    raised: step === 'z-index' ? chosen : 'none',
    cardLines,
    landingSaid: moved.map(landingSentence(cardLines)).orElse(''),
    chooseStep: next => {
      if (next === 'block') without(['demos-pile', 'demos-raised']);
      else if (next === 'z-index') keep({'demos-pile': next});
      else keep({'demos-pile': next}, {without: ['demos-raised']});
    },
    raise: card => keep({'demos-pile': 'z-index', 'demos-raised': card}),
    moveLine: (card, way) => {
      const reordered = pileOrder.moved(cardLines, card, way);
      const landing = {state: {moved: card}};
      if (pileOrder.written(reordered) === pileOrder.written(pileOrder.inCode)) {
        keep({}, {...landing, without: ['demos-lines']});
      } else keep({'demos-lines': pileOrder.written(reordered)}, landing);
    }
  };
};
