import {proofKey} from '../proofKey';

describe('the proof key', () => {
  test('should give the challenge the standard gives for its example', async () => {
    const challenge = proofKey.challengeFor('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk');

    expect(await challenge.orNull()).toBe('E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM');
  });

  test('should be a secret the standard takes', () => {
    expect(proofKey.secret()).toMatch(/^[\w-]{43}$/);
  });

  test('should be a new secret each time', () => {
    expect(proofKey.secret()).not.toBe(proofKey.secret());
  });
});
