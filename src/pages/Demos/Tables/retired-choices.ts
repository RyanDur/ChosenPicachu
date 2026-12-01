import {not} from '@ryandur/sand';
import {addressQuery} from '@navigation/search-params';
import {livingStories} from './living-stories';

const tutorial = 'tut';
const openedStories = 'sort';
const names: readonly string[] = [tutorial, openedStories, livingStories.param];

const has = (name: string): boolean => names.includes(name);

const searchWithout = (params: URLSearchParams): string =>
  addressQuery.from(new URLSearchParams([...params].filter(([name]) => not(has(name)))));

export const retiredChoices = {tutorial, openedStories, has, searchWithout};
