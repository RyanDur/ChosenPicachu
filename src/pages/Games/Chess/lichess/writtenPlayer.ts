import {maybe, nothing, some} from '@ryandur/sand';
import * as schema from 'schemawax';

export type Friend = {readonly name: string; readonly rapid?: number | 'notKnown'};

const asWritten = schema.object({
  required: {username: schema.string},
  optional: {perfs: schema.object({
    optional: {rapid: schema.object({required: {games: schema.number, rating: schema.number}})}
  })}
});

const read = ({username: name, perfs}: schema.Output<typeof asWritten>): Friend => ({
  name,
  rapid: maybe(perfs).mBind(({rapid}) => maybe(rapid)).mBind(({games, rating}) => games > 0 ? some(rating) : nothing())
    .orElse(undefined)
});

export const writtenPlayer = {asWritten, read};
