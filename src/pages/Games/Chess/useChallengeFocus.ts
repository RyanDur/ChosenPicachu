import {DOMAttributes, useEffect, useEffectEvent, useState} from 'react';
import {maybe, Maybe, not} from '@ryandur/sand';
import {usePage} from '@page';
import {useWaiting} from './waiting';

const answers = '.waiting-challenges button';

type Focused = {readonly games: HTMLElement; readonly answer: HTMLElement};

type ChallengeFocus = Required<Pick<DOMAttributes<HTMLElement>, 'onFocus' | 'onBlur'>>;

const nextAnswerOrPlay = (games: HTMLElement): Maybe<HTMLElement> =>
  maybe(games.querySelector<HTMLElement>(answers)).or(() => maybe(games.querySelector<HTMLElement>('h3[tabindex]')));

const movesOn = (games: HTMLElement): void => {
  nextAnswerOrPlay(games).map(next => next.focus());
};

export const useChallengeFocus = (): ChallengeFocus => {
  const page = usePage();
  const {held: {challenges}} = useWaiting();
  const [focused, setFocused] = useState<Focused>();
  const goesOn = useEffectEvent((): void => {
    maybe(focused).map(({games, answer}) => not(answer.isConnected) && movesOn(games));
  });

  useEffect(() => goesOn(), [challenges]);

  return {
    onFocus: ({currentTarget, target}) =>
      setFocused(target.matches(answers) ? {games: currentTarget, answer: target} : undefined),
    // a tab the reader leaves blurs what holds focus, and still holds it for when they are back
    onBlur: ({target}) => {
      if (page.document.activeElement !== target) setFocused(undefined);
    }
  };
};
