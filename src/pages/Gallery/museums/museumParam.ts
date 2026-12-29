import * as schema from 'schemawax';
import {Museum} from '@pages/Gallery/museum';

export const museumParam: schema.Decoder<Museum> = schema.literalUnion(...Object.values(Museum));
