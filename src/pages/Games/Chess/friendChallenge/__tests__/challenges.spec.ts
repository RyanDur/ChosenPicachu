import type {ChallengeNews} from '@components/lichess/challenges';
import {Challenge, challenges} from '../challenges';
import {challengeWords} from '../challengeWords';

const none = challenges.initial('Ryan_D');

const asked = challenges.reduce(none, challenges.asked({friend: 'iris_mori'}));

const after = (news: ChallengeNews) => challenges.reduce(asked, challenges.heard({news}));

const waiting = after({type: 'waiting', id: 'game0001'});

describe('a challenge to a friend', () => {
  test('should say Lichess is being asked until it answers', () => {
    expect(challengeWords.of(asked)).toBe('Asking Lichess to send your challenge.');
  });

  test('should say it waits for them once Lichess has sent it', () => {
    expect(challengeWords.of(waiting)).toBe('Sent to iris_mori. Waiting for them.');
  });

  test('should say they accepted', () => {
    expect(challengeWords.of(after({type: 'accepted', id: 'game0001'})))
      .toBe('Sent to iris_mori. They accepted.');
  });

  test('should say they declined', () => {
    expect(challengeWords.of(after({type: 'declined'}))).toBe('Sent to iris_mori. They declined.');
  });

  test('should say the player canceled it on Lichess', () => {
    expect(challengeWords.of(after({type: 'canceled'}))).toBe('Sent to iris_mori. You canceled it on Lichess.');
  });

  test('should say they may still accept when the connection to Lichess drops while it waits', () => {
    expect(challengeWords.of(after({type: 'lost'}))).toBe(
      'The connection to Lichess dropped, so this page won’t hear iris_mori’s answer. They may still accept. ' +
      'Reload the page to look for the game in Boards.'
    );
  });

  test('should say the challenge was not sent when Lichess never answers', () => {
    expect(challengeWords.of(after({type: 'notSent', why: 'silent'})))
      .toBe('Lichess did not answer, so your challenge to iris_mori was not sent. Try again.');
  });

  test('should say the challenge was not sent when Lichess limits the player', () => {
    expect(challengeWords.of(after({type: 'notSent', why: 'busy'}))).toBe(
      'Lichess is limiting requests from you, and your challenge was not sent. Try again later.'
    );
  });

  test('should say they are not accepting challenges when Lichess refuses it', () => {
    expect(challengeWords.of(after({type: 'notSent', why: 'refused'})))
      .toBe('iris_mori is not accepting challenges.');
  });

  test('should say there is no such player', () => {
    expect(challengeWords.of(after({type: 'notSent', why: 'noSuchPlayer'})))
      .toBe('Lichess has no player named iris_mori.');
  });

  test('should say nothing before one is sent', () => {
    expect(challengeWords.of(none)).toBe('');
  });
});

describe('challenging a friend while a challenge waits', () => {
  test('should say the challenge to the same friend is still waiting', () => {
    const again = challenges.reduce(waiting, challenges.asked({friend: 'iris_mori'}));

    expect(challengeWords.of(again)).toBe('Your challenge to iris_mori is still waiting.');
  });

  test('should take the same name in other capitals for the same friend', () => {
    const again = challenges.reduce(waiting, challenges.asked({friend: 'Iris_Mori'}));

    expect(challengeWords.of(again)).toBe('Your challenge to iris_mori is still waiting.');
  });

  test('should still hear the same friend accept', () => {
    const again = challenges.reduce(waiting, challenges.asked({friend: 'iris_mori'}));

    const accepted = challenges.reduce(again, challenges.heard({news: {type: 'accepted', id: 'game0001'}}));

    expect(challenges.gameAccepted(accepted).orElse('none')).toBe('game0001');
  });

  test('should send a new one to another friend', () => {
    expect(challenges.sends(waiting, 'tom_vale')).toBe(true);
  });

  test('should send nothing more to the same friend', () => {
    expect(challenges.sends(waiting, 'iris_mori')).toBe(false);
  });

  test('should follow the challenge to the other friend', () => {
    const toTom = challenges.reduce(waiting, challenges.asked({friend: 'tom_vale'}));

    expect(challengeWords.of(challenges.reduce(toTom, challenges.heard({news: {type: 'waiting', id: 'game0002'}}))))
      .toBe('Sent to tom_vale. Waiting for them.');
  });
});

describe('sending a challenge', () => {
  test('should send the first one', () => {
    expect(challenges.sends(none, 'iris_mori')).toBe(true);
  });

  test('should send nothing more until Lichess has answered the last one', () => {
    expect(challenges.sends(asked, 'tom_vale')).toBe(false);
  });

  test('should send another to the same friend once they declined', () => {
    expect(challenges.sends(after({type: 'declined'}), 'iris_mori')).toBe(true);
  });
});

describe('the game a challenge opens', () => {
  test('should be there once they accept', () => {
    expect(challenges.gameAccepted(after({type: 'accepted', id: 'game0001'})).orElse('none')).toBe('game0001');
  });

  test('should not be there while it waits', () => {
    expect(challenges.gameAccepted(waiting).orElse('none')).toBe('none');
  });
});

describe('a challenge when the player chooses a friend from their list', () => {
  const chosen = (challenge: Challenge) => challenges.reduce(challenge, challenges.friendChosen());

  test('should still say Lichess is being asked', () => {
    expect(challengeWords.of(chosen(asked))).toBe('Asking Lichess to send your challenge.');
  });

  test('should still hear Lichess answer', () => {
    const heard = challenges.reduce(chosen(asked), challenges.heard({news: {type: 'waiting', id: 'game0001'}}));

    expect(challengeWords.of(heard)).toBe('Sent to iris_mori. Waiting for them.');
  });

  test('should still wait for them', () => {
    expect(challengeWords.of(chosen(waiting))).toBe('Sent to iris_mori. Waiting for them.');
  });

  test('should keep the game they accepted', () => {
    expect(challenges.gameAccepted(chosen(after({type: 'accepted', id: 'game0001'}))).orElse('none'))
      .toBe('game0001');
  });

  test('should say nothing of one that is over', () => {
    expect(challengeWords.of(chosen(after({type: 'declined'})))).toBe('');
  });

  test('should no longer say the player can’t challenge themselves', () => {
    expect(challengeWords.of(chosen(challenges.reduce(none, challenges.ownNameChosen())))).toBe('');
  });
});

describe('a challenge to the player’s own name', () => {
  const ownName = challenges.reduce(waiting, challenges.ownNameChosen());

  test('should say the player can’t challenge themselves', () => {
    expect(challengeWords.of(ownName)).toBe('You can’t challenge yourself.');
  });

  test('should still follow the one that waits', () => {
    expect(challengeWords.of(challenges.reduce(ownName, challenges.heard({news: {type: 'declined'}}))))
      .toBe('Sent to iris_mori. They declined.');
  });

  test('should go once a friend is chosen', () => {
    expect(challengeWords.of(challenges.reduce(ownName, challenges.asked({friend: 'tom_vale'}))))
      .toBe('Asking Lichess to send your challenge.');
  });
});

describe('a challenge to a name no player can have', () => {
  test('should not take the name Lichess uses for the computer as a player’s', () => {
    expect(challenges.isPlayerName('AI')).toBe(false);
  });

  test('should say Lichess has no player by that name', () => {
    expect(challengeWords.of(challenges.reduce(none, challenges.impossibleNameChosen({friend: 'open'}))))
      .toBe('Lichess has no player named open.');
  });
});

describe('a challenge whose player has left', () => {
  test('should say nothing to the next player', () => {
    expect(challengeWords.of(challenges.reduce(waiting, challenges.playerChanged({player: 'Grace'})))).toBe('');
  });
});

describe('choosing another kind of game', () => {
  const saidAfter = (challenge: Challenge): string =>
    challengeWords.of(challenges.reduce(challenge, challenges.otherGameChosen()));

  const afterNews = (news: ChallengeNews): string => saidAfter(after(news));

  test('should clear a challenge they declined', () => {
    expect(afterNews({type: 'declined'})).toBe('');
  });

  test('should clear a challenge the player canceled', () => {
    expect(afterNews({type: 'canceled'})).toBe('');
  });

  test('should clear a challenge whose line was lost', () => {
    expect(afterNews({type: 'lost'})).toBe('');
  });

  test('should clear a challenge that was not sent', () => {
    expect(afterNews({type: 'notSent', why: 'refused'})).toBe('');
  });

  test('should clear the word that the player can’t challenge themselves', () => {
    expect(saidAfter(challenges.reduce(none, challenges.ownNameChosen()))).toBe('');
  });

  test('should clear a challenge Lichess is being asked for', () => {
    expect(saidAfter(asked)).toBe('');
  });

  test('should clear a challenge that waits', () => {
    expect(saidAfter(waiting)).toBe('');
  });

  test('should keep a challenge they accepted', () => {
    expect(afterNews({type: 'accepted', id: 'Xe0KZgVJ'})).toBe('Sent to iris_mori. They accepted.');
  });

  test('should clear a challenge that waits behind the word that the player can’t challenge themselves', () => {
    expect(saidAfter(challenges.reduce(waiting, challenges.ownNameChosen()))).toBe('');
  });
});
