import {asyncFailure} from '@ryandur/sand';
import {lichessChat} from '../../__test_support/lichessChat';
import {ChatNews, followedChat, ChatReadFailure} from '../followedChat';
import {gameChat, NamedLine} from '../gameChat';
import {minuteOfRest, requests} from '../../requestQueue';

const lichess = 'https://lichess.test';

type ChatSummary = {readonly lines: readonly NamedLine[]; readonly missing?: ChatNews['missing']};

const whoSaidWhat = ({lines, missing}: ChatNews): ChatSummary =>
  ({lines: lines.map(({name, text}) => ({name, text})), missing});

const follows = () => {
  const leaving = new AbortController();
  const chat = lichessChat.askedAt(lichess);
  const lichessRequests = requests(minuteOfRest());
  const told: ChatSummary[] = [];
  const followed = followedChat({
    reads: leaving => gameChat.read({lichessRequests, lichess, token: 'lio_madeUp', id: 'Xe0KZgVJ', leaving}),
    tell: heard => void told.push(whoSaidWhat(heard)),
    withheld: () => undefined,
    leaving: leaving.signal
  });
  return {chat, told, followed, leaves: () => leaving.abort()};
};

const hi = {name: 'iris_mori', text: 'hi'};

const goodLuck = {name: 'iris_mori', text: 'good luck'};

const written = ({name, text}: typeof hi) => lichessChat.line(name, text);

const refusedFor = (why: ChatReadFailure | 'withheld') => {
  const told: ChatSummary[] = [];
  const asked: string[] = [];
  const followed = followedChat({
    reads: () => {
      asked.push('asked');
      return asyncFailure(why);
    },
    tell: heard => void told.push(whoSaidWhat(heard)),
    withheld: () => undefined,
    leaving: new AbortController().signal
  });
  return {told, asked, followed};
};

const settled = (): Promise<void> => new Promise(resolve => setTimeout(resolve));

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

  test('should tell a line as it arrives while Lichess is asked', async () => {
    const {chat, told, followed} = follows();
    followed.opened([]);
    await vi.waitFor(() => expect(chat.tokens).toHaveLength(1));

    followed.hears(goodLuck);

    expect(told).toEqual([{lines: [goodLuck]}]);
  });

  test('should tell a line as it arrives once Lichess did not answer, still saying why', async () => {
    const {chat, told, followed} = follows();
    followed.opened([]);
    await chat.goesSilent(1);
    await vi.waitFor(() => expect(told).toHaveLength(1));

    followed.hears(goodLuck);

    expect(told[told.length - 1]).toEqual({lines: [goodLuck], missing: 'silent'});
  });

  test('should tell a line once when it arrives while Lichess is asked', async () => {
    const {chat, told, followed} = follows();
    followed.opened([]);
    await vi.waitFor(() => expect(chat.tokens).toHaveLength(1));
    followed.hears(goodLuck);
    await chat.answers(1, [written(hi)]);

    await chat.answers(2, [written(hi), written(goodLuck)]);

    await vi.waitFor(() => expect(told[told.length - 1]).toEqual({lines: [hi, goodLuck]}));
  });

  test('should tell what was said before as soon as Lichess answers, though a line has arrived meanwhile', async () => {
    const {chat, told, followed} = follows();
    followed.opened([]);
    await vi.waitFor(() => expect(chat.tokens).toHaveLength(1));
    followed.hears(goodLuck);

    await chat.answers(1, [written(hi)]);

    await vi.waitFor(() => expect(told).toEqual([{lines: [goodLuck]}, {lines: [hi, goodLuck]}]));
  });

  test('should tell a line once when the first answer holds it already', async () => {
    const {chat, told, followed} = follows();
    followed.opened([]);
    await vi.waitFor(() => expect(chat.tokens).toHaveLength(1));
    followed.hears(goodLuck);

    await chat.answers(1, [written(hi), written(goodLuck)]);

    await vi.waitFor(() => expect(told).toHaveLength(2));
    expect(told[1]).toEqual({lines: [hi, goodLuck]});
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

  test('should tell a line once when the stream opens again while Lichess is still asked', async () => {
    const {chat, told, followed} = follows();
    followed.opened([]);
    await vi.waitFor(() => expect(chat.tokens).toHaveLength(1));
    followed.hears(goodLuck);
    followed.opened([{...goodLuck, orderLearned: 0}]);

    followed.hears(hi);

    expect(told[told.length - 1]).toEqual({lines: [goodLuck, hi]});
  });

  test('should keep the lines it has, and say earlier ones may be missing, when Lichess does not answer', async () => {
    const {chat, told, followed} = follows();
    followed.opened([]);
    await vi.waitFor(() => expect(chat.tokens).toHaveLength(1));
    followed.hears(goodLuck);

    await chat.goesSilent(1);

    await vi.waitFor(() => expect(told[told.length - 1]).toEqual({lines: [goodLuck], missing: 'silent'}));
  });

  test('should keep a line that arrived while Lichess was asked when it does not answer again', async () => {
    const {chat, told, followed} = follows();
    followed.opened([]);
    await vi.waitFor(() => expect(chat.tokens).toHaveLength(1));
    followed.hears(goodLuck);
    await chat.answers(1, [written(hi)]);

    await chat.goesSilent(2);

    await vi.waitFor(() => expect(told[told.length - 1]).toEqual({lines: [hi, goodLuck], missing: 'silent'}));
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

  test('should tell nothing more, and not ask again, once the player has left the game', async () => {
    const {chat, told, followed, leaves} = follows();
    followed.opened([]);
    await vi.waitFor(() => expect(chat.tokens).toHaveLength(1));
    followed.hears(goodLuck);

    leaves();
    await chat.answers(1, [written(hi)]);
    await settled();

    expect(chat.tokens).toHaveLength(1);
    expect(told).toEqual([{lines: [goodLuck]}]);
  });

  test('should tell nothing when the chat may not be read', async () => {
    const {told, asked, followed} = refusedFor('withheld');
    followed.opened([]);
    await settled();

    followed.hears(goodLuck);
    await settled();

    expect(asked).toHaveLength(2);
    expect(told).toEqual([]);
  });

  test('should tell nothing once the sign-in has ended', async () => {
    const {told, asked, followed} = refusedFor('signInEnded');
    followed.opened([]);
    await settled();

    followed.hears(goodLuck);
    await settled();

    expect(asked).toHaveLength(2);
    expect(told).toEqual([]);
  });

  test('should tell nothing once the player has signed out', async () => {
    const {told, asked, followed} = refusedFor('signedOut');
    followed.opened([]);
    await settled();

    followed.hears(goodLuck);
    await settled();

    expect(asked).toHaveLength(2);
    expect(told).toEqual([]);
  });
});
