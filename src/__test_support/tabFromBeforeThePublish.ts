import {onTestFinished} from 'vitest';

const holds = (locks: LockManager, name: string): Promise<void> => new Promise(held =>
  void locks.request(name, () => new Promise<void>(closes => {
    onTestFinished(() => closes());
    held();
  })));

export const tabFromBeforeThePublish = {holds};
