import {useLocation} from 'react-router';
import {placesKept} from '@navigation/searchParams';

type DeskAddress = {
  to: string;
  leaving: readonly string[];
};

export const useDeskAddress = (): DeskAddress => ({to: useLocation().pathname, leaving: placesKept.names});
