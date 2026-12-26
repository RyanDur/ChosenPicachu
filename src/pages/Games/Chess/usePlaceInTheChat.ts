import {FocusEvent, useEffect, useEffectEvent, useState} from 'react';
import {maybe, not} from '@ryandur/sand';
import {usePage} from '@page/thePage';

type PlaceInTheChat = {
  readonly onFocus: (event: FocusEvent<HTMLElement>) => void;
  readonly onBlur: (event: FocusEvent<HTMLElement>) => void;
};

export const usePlaceInTheChat = (hasAField: boolean): PlaceInTheChat => {
  const page = usePage();
  const [cardTypedIn, setCardTypedIn] = useState<HTMLElement>();

  const movesToTheHeading = useEffectEvent(() => {
    maybe(cardTypedIn).mBind(card => maybe(card.querySelector('h3')))
      .map(heading => heading.focus({preventScroll: true}));
  });

  useEffect(() => {
    if (not(hasAField)) movesToTheHeading();
  }, [hasAField]);

  return {
    onFocus: ({currentTarget: card, target}) => setCardTypedIn(maybe(card.querySelector('.say-to-opponent'))
      .mBind(form => maybe(form.contains(target) ? card : undefined)).orElse(undefined)),
    // a tab the player leaves blurs what holds focus, and still holds it for when they are back
    onBlur: ({target}) => setCardTypedIn(held => page.document.activeElement === target ? held : undefined)
  };
};
