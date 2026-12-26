import {DOMAttributes, useEffect, useEffectEvent, useState} from 'react';
import {maybe, Maybe} from '@ryandur/sand';
import {usePage} from '@page/thePage';
import {useWaiting} from './waiting';

const answers = '.waiting-challenges button';

type Focused = {readonly games: HTMLElement; readonly answer: HTMLElement; readonly place: number};

type ChallengeFocus = Required<Pick<DOMAttributes<HTMLElement>, 'onFocus' | 'onBlur'>>;

const cardsIn = (games: HTMLElement): HTMLElement[] =>
  [...games.querySelectorAll<HTMLElement>('.waiting-challenges > li')];

const focusedOn = (answer: HTMLElement, games: HTMLElement): Focused =>
  ({games, answer, place: cardsIn(games).findIndex(card => card.contains(answer))});

const nextAnswerOrPlay = ({games, place}: Focused): Maybe<HTMLElement> => {
  const cards = cardsIn(games);
  return maybe(cards[Math.min(place, cards.length - 1)])
    .mBind(card => maybe(card.querySelector<HTMLElement>('button')))
    .or(() => maybe(games.querySelector<HTMLElement>('h3[tabindex]')));
};

export const useChallengeFocus = (): ChallengeFocus => {
  const page = usePage();
  const {held: {challenges}} = useWaiting();
  const [focused, setFocused] = useState<Focused>();
  const goesOn = useEffectEvent((): void => {
    maybe(focused).map(held => held.answer.isConnected
      ? setFocused(focusedOn(held.answer, held.games))
      : nextAnswerOrPlay(held).map(next => next.focus()));
  });

  useEffect(() => goesOn(), [challenges]);

  return {
    onFocus: ({currentTarget, target}) =>
      setFocused(target.matches(answers) ? focusedOn(target, currentTarget) : undefined),
    // a tab the reader leaves blurs what holds focus, and still holds it for when they are back
    onBlur: ({target}) => {
      if (page.document.activeElement !== target) setFocused(undefined);
    }
  };
};
