import {http, HttpResponse} from 'msw';
import {freshBrowser} from '@__test_support/freshBrowser';
import {server} from '@__test_support/server';
import {followedPlayers} from '../__test_support/followedPlayers';
import {signIn as seat} from '../__test_support/signIn';
import {playerSignIn} from '../playerSignIn';

const lichess = 'https://lichess.test';

const asked = {lichess, level: 3, color: 'white'} as const;

const made = {lichess, id: 'Xe0KZgVJ', move: {from: 'e2', to: 'e4'}} as const;

describe('starting a game with nobody signed in', () => {
  test('should say nobody is signed in, and not that a sign-in has ended', async () => {
    const signIn = playerSignIn(freshBrowser().tab());

    const started = await signIn.startsComputerGame(asked).value;

    expect(started.either(() => 'started', why => why)).toBe('signedOut');
  });
});

describe('playing a move with nobody signed in', () => {
  test('should say nobody is signed in, and not that a sign-in has ended', async () => {
    const signIn = playerSignIn(freshBrowser().tab());

    const played = await signIn.playsMove(made).value;

    expect(played.either(() => 'played', why => why)).toBe('signedOut');
  });
});

describe('listing games when Lichess refuses a sign-in and another tab has signed in since', () => {
  const listedAfterSigningInAs = async (name: string) => {
    const browser = freshBrowser();
    seat.keptByAnotherTab({browser}, 'Ryan_D', 'lio_old');
    const signIn = playerSignIn(browser.tab());
    seat.keptByAnotherTab({browser}, name, 'lio_new');
    const sent: (string | null)[] = [];
    server.use(
      http.get(`${lichess}/api/account/playing`, ({request}) => {
        const authorization = request.headers.get('authorization');
        sent.push(authorization);
        return authorization === 'Bearer lio_new'
          ? HttpResponse.json({nowPlaying: []})
          : new HttpResponse(null, {status: 401});
      }),
      http.get(`${lichess}/api/games/user/:name`, () => new HttpResponse(''))
    );
    const listed = await signIn.listsGames({lichess, leaving: new AbortController().signal}).value;
    return {sent, answer: listed.either(() => 'listed', why => why)};
  };

  test('should ask again with the new sign-in of the same player', async () => {
    expect(await listedAfterSigningInAs('Ryan_D')).toEqual({sent: ['Bearer lio_old', 'Bearer lio_new'], answer: 'listed'});
  });

  test('should not ask for another player’s games', async () => {
    expect(await listedAfterSigningInAs('Grace')).toEqual({sent: ['Bearer lio_old'], answer: 'signInEnded'});
  });
});

const both = ['board:play', 'follow:read'];

const onlyTheNewSignIn = (answer: () => Response) => ({request}: {readonly request: Request}): Response =>
  request.headers.get('authorization') === 'Bearer lio_new' ? answer() : new HttpResponse(null, {status: 401});

const signedInAgainElsewhere = () => {
  const browser = freshBrowser();
  seat.keptByAnotherTab({browser}, 'Ryan_D', 'lio_old', both);
  const signIn = playerSignIn(browser.tab());
  seat.keptByAnotherTab({browser}, 'Ryan_D', 'lio_new', both);
  return signIn;
};

describe('asking about friends when Lichess refuses a sign-in and another tab has kept a newer one', () => {
  test('should list who the player follows', async () => {
    server.use(http.get(`${lichess}/api/rel/following`, onlyTheNewSignIn(() =>
      followedPlayers.linesOf([followedPlayers.someone('marco_egret', 1611)]))));

    const listed = await signedInAgainElsewhere().listsFriends({lichess, leaving: new AbortController().signal}).value;

    expect(listed.either(({friends}) => friends.map(({name}) => name), why => why)).toEqual(['marco_egret']);
  });

  test('should say when the two last played', async () => {
    server.use(http.get(`${lichess}/api/games/user/:name`, onlyTheNewSignIn(() =>
      followedPlayers.linesOf([{id: 'iet0Heir', lastMoveAt: 1700000000000}]))));

    const played = await signedInAgainElsewhere()
      .lastPlayedWith({lichess, friend: 'marco_egret', leaving: new AbortController().signal}).value;

    expect(played.either(at => at.orElse(0), why => why)).toBe(1700000000000);
  });
});
