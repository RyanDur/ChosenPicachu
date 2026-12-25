import {challengeAsked} from '../__test_support/challengeAsked';

describe('a challenge sent to a friend', () => {
  test('should close its connection when another player signs in', async () => {
    const letsGo = vi.fn();
    const asked = await challengeAsked.by('ada_lov', letsGo);

    asked.signsIn('grace_h');

    expect(letsGo).toHaveBeenCalledOnce();
  });

  test('should close its connection when the player chooses another game', async () => {
    const letsGo = vi.fn();
    const asked = await challengeAsked.by('ada_lov', letsGo);

    await asked.choosesAnotherGame();

    expect(letsGo).toHaveBeenCalledOnce();
  });

  test('should keep its connection while the same player stays', async () => {
    const letsGo = vi.fn();
    const asked = await challengeAsked.by('ada_lov', letsGo);

    asked.signsIn('ada_lov');

    expect(letsGo).not.toHaveBeenCalled();
  });
});
