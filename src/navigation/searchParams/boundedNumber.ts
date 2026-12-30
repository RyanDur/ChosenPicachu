import * as schema from 'schemawax';
import {numberParam} from './numberParam';

export const boundedNumber = {
  between: (least: number, most: number): schema.Decoder<number> =>
    numberParam.andThen(number => {
      if (number < least || number > most) throw new schema.DecoderError(`The address offers ${least} to ${most}, not ${number}`);
      return number;
    })
};
