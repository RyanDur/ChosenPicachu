import * as schema from 'schemawax';
import {Maybe, maybe} from '@ryandur/sand';
import {RetiredAsked, retiring} from '../retiring';
import {livingStories} from './living-stories';

const tutorial = 'tut';
const openedStories = 'sort';

export type Asked = {
  readonly tutorial: Maybe<string>;
  readonly openedStories: readonly string[];
  readonly namedStories: readonly string[];
};

const listed = (value?: string): string[] => maybe(value).orElse('').split(',');

const askedIn = (asked: RetiredAsked): Asked => ({
  tutorial: maybe(asked[tutorial]),
  openedStories: listed(asked[openedStories]),
  namedStories: listed(asked[livingStories.param])
});

export const retiredChoices = {askedIn, ...retiring({
  [tutorial]: schema.string, [openedStories]: schema.string, [livingStories.param]: schema.string
})};
