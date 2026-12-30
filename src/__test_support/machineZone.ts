import {afterEach, beforeEach, vi} from 'vitest';

const movesTo = (zone: string): void => {
  vi.stubEnv('TZ', zone);
};

const setTo = (zone: string): void => {
  beforeEach(() => movesTo(zone));
  afterEach(() => vi.unstubAllEnvs());
};

export const machineZone = {setTo, movesTo};
