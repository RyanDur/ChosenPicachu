import {unions} from '@components/unions';
import type {ChallengesHeard} from '../lichess';

export type Waiting = {readonly player: string; readonly isHeardInAnotherTab: boolean};

type Told = {readonly type: 'told'; readonly player: string; readonly news: ChallengesHeard};

const initial = (player: string): Waiting => ({player, isHeardInAnotherTab: false});

const about = (held: Waiting, player: string): Waiting => held.player === player ? held : initial(player);

const told = (player: string, news: ChallengesHeard): Told => ({type: 'told', player, news});

const reduce = (held: Waiting, {player, news}: Told): Waiting => {
  const waiting = about(held, player);
  return unions.someCaseOf(news, 'type', {
    heardIn: ({tab}): Waiting => ({...waiting, isHeardInAnotherTab: tab === 'another'}),
    signInEnded: (): Waiting => initial(player)
  }).orElse(waiting);
};

export const waiting = {initial, about, told, reduce};
