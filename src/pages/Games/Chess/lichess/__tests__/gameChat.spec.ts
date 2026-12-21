import {lichessChat} from '../__test_support/lichessChat';
import {gameChat} from '../gameChat';
import {minuteOfRest} from '../minuteOfRest';
import {requests} from '../requests';

const lichess = 'https://lichess.test';

const reads = () => gameChat.read({
  lichessRequests: requests(minuteOfRest()), lichess, token: 'lio_madeUp', id: 'Xe0KZgVJ', waiting: new AbortController().signal
}).value;

const whyNot = async (status: number): Promise<unknown> => {
  const chat = lichessChat.askedAt(lichess);
  const read = reads();
  await chat.refuses(1, status);
  return (await read).either((): unknown => 'read', why => why);
};

describe('what was said before the page opened', () => {
  test('should be read in the order it was said', async () => {
    const chat = lichessChat.askedAt(lichess);
    const read = reads();
    await chat.answers(1, [lichessChat.line('iris_mori', 'hi'), lichessChat.line('ryan_d', 'hello')]);

    expect((await read).either((lines): unknown => lines, why => why))
      .toEqual([{name: 'iris_mori', text: 'hi'}, {name: 'ryan_d', text: 'hello'}]);
    expect(chat.tokens).toEqual(['Bearer lio_madeUp']);
  });

  test('should be missing because the sign-in has ended when Lichess no longer takes the token', async () => {
    expect(await whyNot(401)).toBe('signInEnded');
  });

  test('should be missing because Lichess is busy when it asks for a wait', async () => {
    expect(await whyNot(429)).toBe('busy');
  });

  test('should be missing because it cannot be read when Lichess answers something else', async () => {
    const chat = lichessChat.askedAt(lichess);
    const read = reads();
    await chat.answersOddly(1);

    expect((await read).either((): unknown => 'read', why => why)).toBe('unreadable');
  });

  test('should be missing because it cannot be read when Lichess answers with a page', async () => {
    const chat = lichessChat.askedAt(lichess);
    const read = reads();
    await chat.answersWithAPage(1);

    expect((await read).either((): unknown => 'read', why => why)).toBe('unreadable');
  });

  test('should be missing because Lichess did not answer when it fails', async () => {
    expect(await whyNot(502)).toBe('silent');
  });
});

describe('a line of the game’s stream', () => {
  const saidIn = (line: object): unknown => gameChat.saidIn(JSON.stringify(line)).orNull();

  test('should be what a player said', () => {
    expect(saidIn(lichessChat.said('Iris_Mori', 'good luck'))).toEqual({name: 'Iris_Mori', text: 'good luck'});
  });

  test('should not be what someone watching said', () => {
    expect(saidIn(lichessChat.said('marco_egret', 'good luck', 'spectator'))).toBeNull();
  });

  test('should not be anything said when it is a move', () => {
    expect(saidIn({type: 'gameState', moves: 'e2e4', status: 'started'})).toBeNull();
  });
});

describe('who said a line', () => {
  const players = {player: 'Ryan_D', opponent: 'iris_mori'};

  const heard = (name: string, opponent = players.opponent): unknown =>
    gameChat.between({...players, opponent}, [{name, text: 'hi', learned: 0}]).map(({by, text}) => ({by, text}));

  test('should be the player, however Lichess writes their name', () => {
    expect(heard('ryan_d')).toEqual([{by: 'player', text: 'hi'}]);
  });

  test('should be the opponent, however Lichess writes their name', () => {
    expect(heard('Iris_Mori')).toEqual([{by: 'opponent', text: 'hi'}]);
  });

  test('should be no one when Lichess itself wrote it', () => {
    expect(heard('lichess')).toEqual([]);
  });

  test('should be the opponent when their name only contains Lichess’s', () => {
    expect(heard('lichess_fan', 'lichess_fan')).toEqual([{by: 'opponent', text: 'hi'}]);
  });
});
