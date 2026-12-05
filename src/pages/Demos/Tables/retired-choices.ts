import * as schema from 'schemawax';
import {Maybe, maybe} from '@ryandur/sand';
import {retiring} from '../retiring';
import {retiredAsked} from '../retiredAsked';
import {livingStories} from './living-stories';

const tutorial = 'tut';
const openedStories = 'sort';

const retiredAsks = schema.object({
  optional: {[tutorial]: schema.string, [openedStories]: schema.string, [livingStories.param]: schema.string}
});

export type Asked = {
  readonly tutorial: Maybe<string>;
  readonly openedStories: readonly string[];
  readonly namedStories: readonly string[];
};

const askedNothing: schema.Output<typeof retiredAsks> = {};

const listed = (value?: string): string[] => maybe(value).orElse('').split(',');

const askedIn = (params: URLSearchParams): Asked => {
  const read = retiredAsked(retiredAsks, params, askedNothing);
  return {
    tutorial: maybe(read[tutorial]),
    openedStories: listed(read[openedStories]),
    namedStories: listed(read[livingStories.param])
  };
};

export const retiredChoices = {askedIn, ...retiring([tutorial, openedStories, livingStories.param])};
