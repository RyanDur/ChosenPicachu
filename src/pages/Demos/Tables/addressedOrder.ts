import * as schema from 'schemawax';
import {not} from '@ryandur/sand';

const namesIn = (written: string): string[] => written.split(',');

const namesEachOnce = (names: readonly string[], each: readonly string[]): boolean =>
  names.length === each.length && each.every(name => names.includes(name));

const naming = (each: readonly string[]): schema.Decoder<string> => schema.string.andThen(written => {
  if (not(namesEachOnce(namesIn(written), each))) {
    throw new schema.DecoderError(`The address names each of ${each.join(', ')} once, not ${written}`);
  }
  return written;
});

export const addressedOrder = {namesIn, namesEachOnce, naming};
