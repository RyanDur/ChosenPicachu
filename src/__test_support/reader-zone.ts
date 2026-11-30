import {afterEach, beforeEach, vi} from 'vitest';

const is = (zone: string): void => {
  beforeEach(() => vi.stubEnv('TZ', zone));
  afterEach(() => vi.unstubAllEnvs());
};

export const readerZone = {is};
