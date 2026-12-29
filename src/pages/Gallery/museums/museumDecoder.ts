import * as schema from 'schemawax';
import {Museum} from '@pages/Gallery/museum';

export const museumDecoder: schema.Decoder<Museum> = schema.literalUnion(...Object.values(Museum));
