import {Environment, Workers} from '@transport';
import {WatchedWorkers} from './workersContainer';

type LentLater = {
  readonly environment: Partial<Environment>;
  readonly lend: (watched: WatchedWorkers) => void;
};

const none: Partial<Environment> = {workers: undefined};

export const workersEnvironment = {
  of: ({workers}: WatchedWorkers): Partial<Environment> => ({workers}),
  none,
  lentLater: (): LentLater => {
    let lent: {readonly workers?: Workers} = {};
    return {
      environment: {
        get workers() {
          return lent.workers;
        }
      },
      lend: ({workers}) => {
        lent = {workers};
      }
    };
  }
};
