import {asyncFailure} from '@ryandur/sand';
import {lichessChat} from '../__test_support/lichessChat';
import {ChatHeard, followedChat} from '../followedChat';
import {gameChat} from '../gameChat';
import {minuteOfRest} from '../minuteOfRest';
import {requests} from '../requests';

const lichess = 'https://lichess.test';

const follows = () => {
  const chat = lichessChat.askedAt(lichess);
  const lichessRequests = requests(minuteOfRest());
  const told: ChatHeard[] = [];
  const followed = followedChat({
    reads: () => gameChat.read({
      lichessRequests, lichess, token: 'lio_madeUp', id: 'Xe0KZgVJ', leaving: new AbortController().signal
    }),
    tell: heard => void told.push(heard)
  });
  return {chat, told, followed};
};

const hi = {name: 'iris_mori', text: 'hi'};

const goodLuck = {name: 'iris_mori', text: 'good luck'};

const written = ({name, text}: typeof hi) => lichessChat.line(name, text);

describe('following what is said in a game', () => {
  test('should tell what was said before', async () => {
    const {chat, told, followed} = follows();
    followed.opened([]);

    await chat.answers(1, [written(hi)]);

    await vi.waitFor(() => expect(told).toEqual([{lines: [hi]}]));
  });

  test('should tell that nothing was said yet', async () => {
    const {chat, told, followed} = follows();
    followed.opened([]);

    await chat.answers(1, []);

    await vi.waitFor(() => expect(told).toEqual([{lines: []}]));
  });

  test('should add a line as it arrives', async () => {
    const {chat, told, followed} = follows();
    followed.opened([]);
    await chat.answers(1, [written(hi)]);
    await vi.waitFor(() => expect(told).toHaveLength(1));

    followed.hears(goodLuck);

    expect(told[1]).toEqual({lines: [hi, goodLuck]});
    expect(chat.tokens).toHaveLength(1);
  });

  test('should tell the same words twice when they were said twice', async () => {
    const {chat, told, followed} = follows();
    followed.opened([]);
    await chat.answers(1, [written(hi)]);
    await vi.waitFor(() => expect(told).toHaveLength(1));

    followed.hears(hi);

    expect(told[1]).toEqual({lines: [hi, hi]});
  });

  test('should tell a line once when it arrives while Lichess is asked', async () => {
    const {chat, told, followed} = follows();
    followed.opened([]);
    await vi.waitFor(() => expect(chat.tokens).toHaveLength(1));
    followed.hears(goodLuck);
    await chat.answers(1, [written(hi)]);

    await chat.answers(2, [written(hi), written(goodLuck)]);

    await vi.waitFor(() => expect(told).toEqual([{lines: [hi, goodLuck]}]));
  });

  test('should tell what was said while the stream was down once it opens again', async () => {
    const {chat, told, followed} = follows();
    followed.opened([]);
    await chat.answers(1, [written(hi)]);
    await vi.waitFor(() => expect(told).toHaveLength(1));
    followed.opened([]);

    await chat.answers(2, [written(hi), written(goodLuck)]);

    await vi.waitFor(() => expect(told[1]).toEqual({lines: [hi, goodLuck]}));
  });

  test('should keep the lines it has, and say earlier ones may be missing, when Lichess does not answer', async () => {
    const {chat, told, followed} = follows();
    followed.opened([]);
    await vi.waitFor(() => expect(chat.tokens).toHaveLength(1));
    followed.hears(goodLuck);

    await chat.goesSilent(1);

    await vi.waitFor(() => expect(told).toEqual([{lines: [goodLuck], missing: 'silent'}]));
  });

  test('should keep a line that arrived while Lichess was asked when it does not answer again', async () => {
    const {chat, told, followed} = follows();
    followed.opened([]);
    await vi.waitFor(() => expect(chat.tokens).toHaveLength(1));
    followed.hears(goodLuck);
    await chat.answers(1, [written(hi)]);

    await chat.goesSilent(2);

    await vi.waitFor(() => expect(told).toEqual([{lines: [hi, goodLuck], missing: 'silent'}]));
  });

  test('should say Lichess is busy when that is why earlier lines may be missing', async () => {
    const {chat, told, followed} = follows();
    followed.opened([]);

    await chat.refuses(1, 429);

    await vi.waitFor(() => expect(told).toEqual([{lines: [], missing: 'busy'}]));
  });

  test('should ask again at the next line after earlier ones could not be read', async () => {
    const {chat, told, followed} = follows();
    followed.opened([]);
    await chat.goesSilent(1);
    await vi.waitFor(() => expect(told).toHaveLength(1));
    followed.hears(goodLuck);

    await chat.answers(2, [written(hi), written(goodLuck)]);

    await vi.waitFor(() => expect(told[told.length - 1]).toEqual({lines: [hi, goodLuck]}));
  });

  test('should tell nothing when the chat may not be read', async () => {
    const told: ChatHeard[] = [];
    const asked: string[] = [];
    const followed = followedChat({
      reads: () => {
        asked.push('asked');
        return asyncFailure('withheld');
      },
      tell: heard => void told.push(heard)
    });
    followed.opened([]);

    await vi.waitFor(() => {
      followed.hears(goodLuck);
      expect(asked).toHaveLength(2);
    });

    expect(told).toEqual([]);
  });

  test('should tell nothing once the sign-in has ended', async () => {
    const told: ChatHeard[] = [];
    const asked: string[] = [];
    const followed = followedChat({
      reads: () => {
        asked.push('asked');
        return asyncFailure('signInEnded');
      },
      tell: heard => void told.push(heard)
    });
    followed.opened([]);

    await vi.waitFor(() => {
      followed.hears(goodLuck);
      expect(asked).toHaveLength(2);
    });

    expect(told).toEqual([]);
  });

  test('should tell nothing once the player has signed out', async () => {
    const told: ChatHeard[] = [];
    const asked: string[] = [];
    const followed = followedChat({
      reads: () => {
        asked.push('asked');
        return asyncFailure('signedOut');
      },
      tell: heard => void told.push(heard)
    });
    followed.opened([]);

    await vi.waitFor(() => {
      followed.hears(goodLuck);
      expect(asked).toHaveLength(2);
    });

    expect(told).toEqual([]);
  });
});
