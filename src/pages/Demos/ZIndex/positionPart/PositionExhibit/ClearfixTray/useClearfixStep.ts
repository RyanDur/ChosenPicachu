import * as schema from 'schemawax';
import {maybe, not} from '@ryandur/sand';
import {useDecodedSearchParams} from '@navigation/searchParams';

export type Step = 'in-the-flow' | 'float' | 'the-clearfix' | 'what-we-have-now';

type ClearfixStep = {
  readonly step: Step;
  readonly isOpen: boolean;
  readonly opens: () => void;
  readonly closes: () => void;
  readonly goesTo: (step: Step) => void;
};

const firstStep: Step = 'in-the-flow';

export const useClearfixStep = (): ClearfixStep => {
  const {'demos-clearfix': step, keep, without} = useDecodedSearchParams({
    'demos-clearfix': schema.literalUnion('in-the-flow', 'float', 'the-clearfix', 'what-we-have-now')
  });
  const chosen = maybe(step);
  const goesTo = (next: Step): void => keep({'demos-clearfix': next});
  return {
    step: chosen.orElse(firstStep),
    isOpen: not(chosen.isNothing),
    opens: () => goesTo(firstStep),
    closes: () => without(['demos-clearfix']),
    goesTo
  };
};
