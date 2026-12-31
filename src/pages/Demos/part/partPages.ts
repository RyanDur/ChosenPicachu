import {Maybe, maybe} from '@ryandur/sand';
import type {PartsEntry} from '../PartsLayout';
import {demoTab, Tabs} from '../tab';

type PartListings = Readonly<Record<string, {readonly description: string}>>;

type PartPages<Page extends string> = {
  readonly all: readonly Page[];
  readonly has: (name: string) => name is Page;
  readonly shownAt: (pathname: string) => Maybe<Page>;
  readonly entryOf: (page: Page) => Pick<PartsEntry, 'to' | 'says'>;
};

const of = <Listings extends PartListings>(tab: Tabs, listings: Listings): PartPages<keyof Listings & string> => {
  type Page = keyof Listings & string;
  const has = (name: string): name is Page => Object.keys(listings).includes(name);
  const addressOf = (page: Page): string => `${demoTab.address(tab)}${page}/`;
  const all = Object.keys(listings).filter(has);
  return {
    all,
    has,
    shownAt: pathname => maybe(all.find(page => addressOf(page) === pathname)),
    entryOf: page => ({to: addressOf(page), says: listings[page].description})
  };
};

export const partPages = {of};
