import {challengeAsked} from '../__test_support/challengeAsked';

describe('a challenge sent to a friend', () => {
  test('should close its connection when another player signs in', async () => {
    const asked = await challengeAsked.by('ada_lov');

    asked.signsIn('grace_h');

    expect(asked.isConnected()).toBe(false);
  });

  test('should close its connection when the player chooses another game', async () => {
    const asked = await challengeAsked.by('ada_lov');

    await asked.choosesAnotherGame();

    expect(asked.isConnected()).toBe(false);
  });

  test('should keep its connection while the same player stays', async () => {
    const asked = await challengeAsked.by('ada_lov');

    asked.signsIn('ada_lov');

    expect(asked.isConnected()).toBe(true);
  });
});
