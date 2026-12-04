import {useSearchParamsObject} from '@navigation/search-params';
import {EachItem, eachItem} from './each-item';

type EachItemChoice = {
  kindOfItem: EachItem;
  choose: (kindOfItem: EachItem) => void;
};

const decoders = {'demos-each-item': eachItem.param};

const defaults: {'demos-each-item': EachItem} = {'demos-each-item': 'draggable'};

export const useEachItem = (): EachItemChoice => {
  const {'demos-each-item': kindOfItem, updateSearchParams} = useSearchParamsObject(decoders, defaults);
  return {kindOfItem, choose: next => updateSearchParams({'demos-each-item': next})};
};
