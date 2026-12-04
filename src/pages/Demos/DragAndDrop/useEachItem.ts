import {useSearchParamsObject} from '@navigation/search-params';
import {EachItem, eachItem} from './each-item';

type EachItemChoice = {
  item: EachItem;
  choose: (item: EachItem) => void;
};

const decoders = {'demos-each-item': eachItem.param};

const defaults: {'demos-each-item': EachItem} = {'demos-each-item': 'draggable'};

export const useEachItem = (): EachItemChoice => {
  const {'demos-each-item': item, updateSearchParams} = useSearchParamsObject(decoders, defaults);
  return {item, choose: next => updateSearchParams({'demos-each-item': next})};
};
