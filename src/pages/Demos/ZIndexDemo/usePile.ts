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
  const {pile, raised: chosen, lines: written, updateSearchParams, removeSearchParams} = useSearchParamsObject(
    {
      pile: schema.literalUnion('block', 'inline', 'overlap', 'z-index'),
      ...raisedCardChoice.decoders,
      lines: schema.string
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
      if (next === 'block') removeSearchParams(['pile', 'raised']);
      else if (next === 'z-index') updateSearchParams({pile: next});
      else updateSearchParams({pile: next}, {without: ['raised']});
    },
    raise: card => updateSearchParams({pile: 'z-index', raised: card}),
    moveLine: (card, way) => {
      const reordered = pileLines.moved(cardLines, card, way);
      const moved = {state: {moved: card}};
      if (pileLines.written(reordered) === pileLines.written(pileLines.inCode)) {
        updateSearchParams({}, {...moved, without: ['lines']});
      } else updateSearchParams({lines: pileLines.written(reordered)}, moved);
    }
  };
};
