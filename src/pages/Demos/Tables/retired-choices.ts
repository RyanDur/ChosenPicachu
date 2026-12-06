import * as schema from 'schemawax';
import {Maybe, maybe} from '@ryandur/sand';
import type {DecodedChoices} from '@navigation/search-params';
import {retiring} from '../retiring';
import {livingStories} from './living-stories';

const tutorial = 'tut';
const openedStories = 'sort';

export type Asked = {
  readonly tutorial: Maybe<string>;
  readonly openedStories: readonly string[];
  readonly namedStories: readonly string[];
};

const listed = (value?: string): string[] => maybe(value).orElse('').split(',');

const askedIn = (decoded: DecodedChoices): Asked => ({
  tutorial: maybe(decoded[tutorial]),
  openedStories: listed(decoded[openedStories]),
  namedStories: listed(decoded[livingStories.param])
});

export const retiredChoices = {askedIn, ...retiring({
  [tutorial]: schema.string, [openedStories]: schema.string, [livingStories.param]: schema.string
})};
