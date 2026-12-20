import {maybe} from '@ryandur/sand';
import {unions} from '@components/unions';
import type {ChallengesHeard, IncomingChallenge} from '../lichess';

export type Waiting = {
  readonly player: string;
  readonly isHeardInAnotherTab: boolean;
  readonly challenges: readonly IncomingChallenge[];
  readonly arrived?: IncomingChallenge;
  readonly triesFailed: number;
};

type Told = {readonly type: 'told'; readonly player: string; readonly news: ChallengesHeard};

const initial = (player: string): Waiting =>
  ({player, isHeardInAnotherTab: false, challenges: [], triesFailed: 0});

const about = (held: Waiting, player: string): Waiting => held.player === player ? held : initial(player);

const told = (player: string, news: ChallengesHeard): Told => ({type: 'told', player, news});

const reduce = (held: Waiting, {player, news}: Told): Waiting => {
  const waiting = about(held, player);
  return unions.caseOf(news, 'type', {
    heardIn: ({tab}): Waiting => ({...initial(player), isHeardInAnotherTab: tab === 'another'}),
    waiting: ({challenges, arrived}): Waiting => ({
      ...waiting, challenges, triesFailed: 0,
      arrived: maybe(arrived).orElse(challenges.find(({id}) => id === waiting.arrived?.id))
    }),
    behind: (): Waiting => ({...waiting, triesFailed: waiting.triesFailed + 1}),
    signInEnded: (): Waiting => initial(player)
  });
};

const sentBy = ({challenger}: IncomingChallenge): string =>
  `${maybe(challenger).orElse('Another player')} challenges you`;

const arrivalSaid = ({arrived}: Waiting): string => maybe(arrived).map(challenge => `${sentBy(challenge)}.`).orElse('');

const counted = (count: number): string => count === 1 ? '1 challenge waiting' : `${count} challenges waiting`;

// Lichess closes a stream now and then, and the first try after it mostly opens the next
const isBehind = ({triesFailed}: Waiting): boolean => triesFailed > 1;

export const waiting = {initial, about, told, reduce, sentBy, arrivalSaid, counted, isBehind};
