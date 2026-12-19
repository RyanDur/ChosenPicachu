import {Decoder} from 'schemawax';
import {attempt, maybe, Maybe} from '@ryandur/sand';

type KeptJson = {
  readonly readBy: <T>(decoder: Decoder<T>) => (text: string) => Maybe<T>;
};

export const keptJson: KeptJson = {
  readBy: decoder => text =>
    attempt((): unknown => JSON.parse(text)).mBind(parsed => maybe(decoder.decode(parsed)))
};
