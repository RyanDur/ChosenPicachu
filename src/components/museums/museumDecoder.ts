import * as schema from 'schemawax';
import {Museum} from '@components/museums/museum';

export const museumDecoder: schema.Decoder<Museum> = schema.literalUnion(...Object.values(Museum));
