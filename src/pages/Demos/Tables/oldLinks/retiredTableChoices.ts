import * as schema from 'schemawax';
import {Maybe, maybe} from '@ryandur/sand';
import type {DecodedChoices} from '@navigation/searchParams';
import {retiredChoices} from '../../oldLinks';
import {livingStories} from './livingStories';

const tutorial = 'tut';
const openedStories = 'sort';

export type RetiredTableChoices = {
  readonly tutorial: Maybe<string>;
  readonly openedStories: readonly string[];
  readonly namedStories: readonly string[];
};

const listed = (value?: string): string[] => maybe(value).orElse('').split(',');

const askedIn = (decoded: DecodedChoices): RetiredTableChoices => ({
  tutorial: maybe(decoded[tutorial]),
  openedStories: listed(decoded[openedStories]),
  namedStories: listed(decoded[livingStories.param])
});

export const retiredTableChoices = {askedIn, ...retiredChoices.from({
  [tutorial]: schema.string, [openedStories]: schema.string, [livingStories.param]: schema.string
})};
