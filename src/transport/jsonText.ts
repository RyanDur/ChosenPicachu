import {Decoder} from 'schemawax';
import {attempt, maybe, Maybe} from '@ryandur/sand';

type JsonText = {
  readonly readBy: <T>(decoder: Decoder<T>) => (text: string) => Maybe<T>;
};

export const jsonText: JsonText = {
  readBy: decoder => text =>
    attempt((): unknown => JSON.parse(text)).mBind(parsed => maybe(decoder.decode(parsed)))
};
