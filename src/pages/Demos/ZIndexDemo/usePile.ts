import {useLocation} from 'react-router';
import {maybe, Maybe, nothing} from '@ryandur/sand';
import {useHydrated} from '@components';
import * as schema from 'schemawax';
import {useSearchParamsObject} from '@navigation/search-params';
import {RaisedCard} from '../ReaderSettings';
import {Card, CardLines, pileLines, Way} from './pile-lines';
import {raisedCardChoice} from './raised-card-choice';

export type Step = 'block' | 'inline' | 'overlap' | 'z-index';

const movedLine = schema.object({required: {moved: schema.literalUnion('first', 'second', 'third')}});

type Pile = {
  step: Step;
  chosen: RaisedCard;
  raised: RaisedCard;
  cardLines: CardLines;
  moved: Maybe<Card>;
  chooseStep: (next: Step) => void;
  raise: (card: RaisedCard) => void;
  moveLine: (card: Card, way: Way) => void;
};

export const usePile = (): Pile => {
  const {
    'demos-pile': pile, 'demos-raised': chosen, 'demos-lines': written, updateSearchParams, removeSearchParams
  } = useSearchParamsObject(
    {
      'demos-pile': schema.literalUnion('block', 'inline', 'overlap', 'z-index'),
      ...raisedCardChoice.decoders,
      'demos-lines': schema.string
    },
    raisedCardChoice.defaults);
  const step = pile ?? (chosen === 'none' ? 'block' : 'z-index');
  const cardLines = pileLines.of(written);
  const {state} = useLocation();
  const hydrated = useHydrated();
  return {
    step,
    chosen,
    raised: step === 'z-index' ? chosen : 'none',
    cardLines,
    moved: hydrated ? maybe(movedLine.decode(state)).map(({moved}) => moved) : nothing(),
    chooseStep: next => {
      if (next === 'block') removeSearchParams(['demos-pile', 'demos-raised']);
      else if (next === 'z-index') updateSearchParams({'demos-pile': next});
      else updateSearchParams({'demos-pile': next}, {without: ['demos-raised']});
    },
    raise: card => updateSearchParams({'demos-pile': 'z-index', 'demos-raised': card}),
    moveLine: (card, way) => {
      const reordered = pileLines.moved(cardLines, card, way);
      const moved = {state: {moved: card}};
      if (pileLines.written(reordered) === pileLines.written(pileLines.inCode)) {
        updateSearchParams({}, {...moved, without: ['demos-lines']});
      } else updateSearchParams({'demos-lines': pileLines.written(reordered)}, moved);
    }
  };
};
