import * as schema from 'schemawax';
import {useDecodedSearchParams} from '@navigation/search-params';

type PileCards = {
  isCollapsed: boolean;
  expand: () => void;
  collapse: () => void;
};

const pileCards = {'demos-pile-cards': schema.literalUnion('expanded')};

export const usePileCards = (): PileCards => {
  const {'demos-pile-cards': cards, keep, without} = useDecodedSearchParams(pileCards);
  return {
    isCollapsed: cards !== 'expanded',
    expand: () => keep({'demos-pile-cards': 'expanded'}),
    collapse: () => without(['demos-pile-cards'])
  };
};
