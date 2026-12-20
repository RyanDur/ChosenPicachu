import {has, maybe, Maybe, not} from '@ryandur/sand';
import * as schema from 'schemawax';
import {Clock} from '../clock';
import {keptJson} from '../keptJson';
import {pieces, Side} from '../model';
import {lichessClock} from './lichessClock';

export type IncomingChallenge = {
  readonly id: string;
  readonly challenger?: string;
  readonly side: Side;
  readonly clock?: Clock;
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
      finalColor: schema.literalUnion('white', 'black'),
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

// a Lichess id is the player's name in lower case
const sentIn = (line: string, player: string): Maybe<Sent> => keptJson.readBy(sent)(line)
  .mBind(({challenge, compat}) => maybe(challenge.destUser?.id === player.toLowerCase() ? challenge : undefined)
    .map(({id, challenger, finalColor, timeControl}): Sent => ({
      challenge: {
        id,
        challenger: challenger?.name,
        side: pieces.otherSide(finalColor),
        clock: lichessClock.ofAChallenge(timeControl).orElse(undefined)
      },
      isNew: has(compat)
    })));

// a challenge's id becomes its game's
const goneIn = (line: string): Maybe<string> => keptJson.readBy(takenBack)(line).map(({challenge}) => challenge.id)
  .or(() => keptJson.readBy(started)(line).map(({game}) => game.id));

// the empty line Lichess sends every seven seconds comes after every challenge that was waiting
const isListWhole = (line: string): boolean => not(has(line.trim()));

export const challengeLines = {sentIn, goneIn, isListWhole};
