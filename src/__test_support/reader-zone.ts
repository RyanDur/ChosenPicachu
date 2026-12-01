import {afterEach, beforeEach, vi} from 'vitest';

const setTo = (zone: string): void => {
  beforeEach(() => vi.stubEnv('TZ', zone));
  afterEach(() => vi.unstubAllEnvs());
};

export const readerZone = {setTo};
