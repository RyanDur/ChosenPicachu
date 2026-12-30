import * as schema from 'schemawax';
import {maybe, Maybe} from '@ryandur/sand';
import {pressedNumber, PressedNumber} from './pressedNumber';

type NumberPressed = {readonly type: 'numberPressed'; readonly pressed?: string};

const message: schema.Decoder<NumberPressed> = schema.object({
  required: {type: schema.literal('numberPressed')},
  optional: {pressed: pressedNumber.decoder}
});

const heard = (posted: unknown): Maybe<Maybe<PressedNumber>> =>
  maybe(message.decode(posted)).map(({pressed}) => maybe(pressed).mBind(pressedNumber.numberIn));

const telling = (pressed: Maybe<PressedNumber>): NumberPressed =>
  ({type: 'numberPressed', ...pressed.map(number => ({pressed: pressedNumber.writtenFrom(number)})).orElse({})});

export const numberPressedMessage = {heard, telling};
