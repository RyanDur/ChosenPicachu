import {not} from '@ryandur/sand';
import {addressQuery} from '@navigation/search-params';
import {livingStories} from './living-stories';

const tutorial = 'tut';
const openedStories = 'sort';
const names: readonly string[] = [tutorial, openedStories, livingStories.param];

const named = (name: string): boolean => names.includes(name);

const searchWithout = (params: URLSearchParams): string =>
  addressQuery.from(new URLSearchParams([...params].filter(([name]) => not(named(name)))));

export const retiredChoices = {tutorial, openedStories, named, searchWithout};
