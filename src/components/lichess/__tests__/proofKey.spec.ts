import {proofKey} from '../proofKey';

describe('the proof key', () => {
  test('should give the challenge the standard gives for its example', async () => {
    const challenge = proofKey.challengeFor(window.crypto, 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk');

    expect(await challenge.orNull()).toBe('E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM');
  });

  test('should have no challenge on a page that is not secure', async () => {
    const challenge = await proofKey.challengeFor({}, 'any secret').value;

    expect(challenge.either(() => 'made', why => why)).toBe('insecure');
  });

  test('should have no challenge when the browser refuses to make it', async () => {
    const refuses = {subtle: {digest: () => Promise.reject(new Error('refused'))}};

    const challenge = await proofKey.challengeFor(refuses, 'any secret').value;

    expect(challenge.either(() => 'made', why => why)).toBe('insecure');
  });

  test('should be a secret the standard takes', () => {
    expect(proofKey.secret(window.crypto)).toMatch(/^[\w-]{43}$/);
  });

  test('should be made from what the page draws', () => {
    expect(proofKey.secret({getRandomValues: bytes => bytes})).toBe('A'.repeat(43));
  });

  test('should be a new secret each time', () => {
    expect(proofKey.secret(window.crypto)).not.toBe(proofKey.secret(window.crypto));
  });
});
