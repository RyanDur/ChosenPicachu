import {has, maybe, Maybe, not} from '@ryandur/sand';
import * as schema from 'schemawax';
import {jsonText} from '@transport';
import {Clock} from '@components/chess/clock';
import {pieces} from '@components/chess';
import {lichessClock} from './lichessClock';
import {ColorAsked} from './sideToPlay';

export type WhyNotPlayed = 'tooFast' | 'notStandard';

export type IncomingChallenge = {
  readonly id: string;
  readonly challenger?: string;
  readonly color: ColorAsked;
  readonly clock?: Clock;
  readonly isRated: boolean;
  readonly whyNotPlayed?: WhyNotPlayed;
};

export type Sent = {readonly challenge: IncomingChallenge; readonly isNew: boolean};

const account = schema.object({required: {id: schema.string, name: schema.string}});

const sent = schema.object({
  required: {
    type: schema.literal('challenge'),
    challenge: schema.object({required: {
      id: schema.string,
      challenger: schema.nullable(account),
      destUser: schema.nullable(account),
      color: schema.literalUnion('white', 'black', 'random'),
      rated: schema.boolean,
      speed: schema.string,
      variant: schema.object({required: {key: schema.string}}),
      timeControl: lichessClock.proposed
    }})
  },
  // Lichess's server adds this to a challenge that comes now, and leaves it out of those waiting when a stream opens
  optional: {compat: schema.unknown}
});

const takenBack = schema.object({required: {
  type: schema.literalUnion('challengeCanceled', 'challengeDeclined'),
  challenge: schema.object({required: {id: schema.string}})
}});

const started = schema.object({required: {
  type: schema.literal('gameStart'), game: schema.object({required: {id: schema.string}})
}});

// the Board API plays blitz and slower when one player challenges another
const tooFast = ['ultraBullet', 'bullet'];

const whyNotPlayed = (variant: string, speed: string): WhyNotPlayed | undefined => {
  if (variant !== 'standard') return 'notStandard';
  return tooFast.includes(speed) ? 'tooFast' : undefined;
};

// a Lichess id is the player's name in lower case
const sentIn = (line: string, player: string): Maybe<Sent> => jsonText.readBy(sent)(line)
  .mBind(({challenge, compat}) => maybe(challenge.destUser?.id === player.toLowerCase() ? challenge : undefined)
    .map(({id, challenger, color, timeControl, rated, variant, speed}): Sent => ({
      challenge: {
        id,
        challenger: challenger?.name,
        color: color === 'random' ? 'either' : pieces.otherSide(color),
        clock: lichessClock.ofAChallenge(timeControl).orElse(undefined),
        isRated: rated,
        whyNotPlayed: whyNotPlayed(variant.key, speed)
      },
      isNew: has(compat)
    })));

const takenBackIn = (line: string): Maybe<string> =>
  jsonText.readBy(takenBack)(line).map(({challenge}) => challenge.id);

// a challenge's id becomes its game's
const startedIn = (line: string): Maybe<string> => jsonText.readBy(started)(line).map(({game}) => game.id);

// the empty line Lichess sends every seven seconds comes after every challenge that was waiting
const isListWhole = (line: string): boolean => not(has(line.trim()));

export const challengeLines = {sentIn, takenBackIn, startedIn, isListWhole};
