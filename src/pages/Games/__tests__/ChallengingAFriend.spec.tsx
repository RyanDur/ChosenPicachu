import {waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {environment} from '@transport';
import {heldClock} from '@__test_support/heldClock';
import {chessBoard} from '../Chess/__test_support/chessBoard';
import {chessDashboard} from '../Chess/__test_support/chessDashboard';
import {clockMenu} from '../Chess/__test_support/clockMenu';
import {friendsTab} from '../Chess/__test_support/friendsTab';
import {newGame} from '../Chess/__test_support/newGame';
import {followedPlayers} from '../Chess/lichess/__test_support/followedPlayers';
import {lichessChallenge} from '../Chess/lichess/__test_support/lichessChallenge';
import {lichessGame} from '../Chess/lichess/__test_support/lichessGame';
import {lichessSearch} from '../Chess/lichess/__test_support/lichessSearch';
import {signIn} from '../Chess/lichess/__test_support/signIn';
import {keptGames} from '../Chess/kept';

const lichess = environment.lichessDomain;

const online = `${Paths.games}?games-where=online`;

const longerThanTypingSettles = 400;

const signedInOnline = async () => {
  const visit = await signIn.signsIn(true);
  await newGame.online();
  return visit;
};

const signedInAt = async (address: string): Promise<void> => {
  const {closes, visitsAgain} = await signIn.signsIn(true);
  closes();
  visitsAgain(address);
};

const signedInWhileFollowing = async (friend: string, ...others: readonly string[]): Promise<void> => {
  followedPlayers.areAt([friend, ...others].map(name => followedPlayers.someone(name)));
  followedPlayers.areAround({});
  followedPlayers.playedAt({});
  await signedInOnline();
  await friendsTab.opens('Friends');
  await friendsTab.row(friend);
  await friendsTab.opens('Games');
};

const isWaitingFor = async (friend = 'iris_mori') => {
  const answer = lichessChallenge.answersAt(lichess);
  const visit = await signedInOnline();
  await newGame.forFriend(friend);
  await newGame.challenges();
  const body = await answer();
  body.sends(lichessChallenge.sent);
  await newGame.says(`Sent to ${friend}. Waiting for them.`);
  return {answer, body, visit};
};

beforeEach(() => followedPlayers.areAt([
  followedPlayers.someone('iris_mori', 1498), followedPlayers.someone('tom_vale', 1611)
]));

describe('choosing a game against a friend', () => {
  test('should be for one screen until the player chooses online', async () => {
    signIn.gamesAt(Paths.games);

    expect(await newGame.where('local')).toBeChecked();
    expect(await newGame.friendField()).toBeDisabled();
  });

  test('should be online, with nothing to choose, against the computer', async () => {
    signIn.gamesAt(Paths.games);

    await newGame.forOnePlayer();

    expect(await newGame.where('online')).toBeChecked();
    expect(await newGame.where('local')).toBeDisabled();
  });

  test('should offer a color and no level', async () => {
    signIn.gamesAt(online);

    expect(await newGame.color('white')).toBeEnabled();
    expect(await newGame.level('3')).toBeDisabled();
  });

  test('should keep where and the friend in the address', async () => {
    await signedInOnline();

    await newGame.forFriend('iris_mori');

    await waitFor(() => expect(signIn.address()).toBe(`${online}&games-friend=iris_mori`));
  });

  test('should fill in the friend the address names', async () => {
    await signedInAt(`${online}&games-friend=iris_mori`);

    expect(await newGame.friendField()).toHaveValue('iris_mori');
  });

  test('should say a signed-out player needs to sign in', async () => {
    signIn.gamesAt(online);

    expect(await newGame.says('Playing online needs you signed in.')).toBeVisible();
    expect(await newGame.signInToPlay()).toBeVisible();
    expect(await newGame.friendField()).toBeDisabled();
  });
});

describe('a friend’s name still being typed', () => {
  beforeEach(() => heldClock.hold());

  afterEach(() => vi.useRealTimers());

  test('should stay out of the address until the player stops typing', async () => {
    await signedInOnline();

    await newGame.forFriend('iris_mori');

    expect(signIn.address()).toBe(online);
  });

  test('should be in the address as soon as the player leaves the field', async () => {
    await signedInOnline();
    await newGame.forFriend('iris_mori');

    await newGame.leavesTheFriendField();

    expect(signIn.address()).toBe(`${online}&games-friend=iris_mori`);
  });

  test('should be dropped when the player goes back', async () => {
    const {browser, closes} = await signIn.signsIn(true);
    closes();
    signIn.gamesAfter(Paths.games, online, browser);
    await newGame.forFriend('iris_mori');

    await clockMenu.goesBackWhileTyping();
    await waitFor(() => expect(signIn.address()).toBe(Paths.games));
    await heldClock.moves(longerThanTypingSettles);

    expect(signIn.address()).toBe(Paths.games);
  });

  test('should be the friend Enter challenges before the address has it', async () => {
    const asked = lichessChallenge.refusedAt(lichess, 429);
    await signedInOnline();

    await newGame.forFriend('iris_mori{Enter}');

    await waitFor(() => expect(asked).toEqual([expect.objectContaining({friend: 'iris_mori'})]));
  });
});

describe('challenging a friend from the New game card', () => {
  test('should leave the empty friend’s field for the browser to refuse', async () => {
    const asked = lichessChallenge.refusedAt(lichess, 429);
    await signedInOnline();

    await newGame.challenges();

    expect(await newGame.friendField()).toBeInvalid();
    expect(asked).toEqual([]);
  });

  test('should ask for a friend first when the name is only spaces', async () => {
    await signedInOnline();
    await newGame.forFriend('   ');

    await newGame.challenges();

    expect(await newGame.says('Choose a friend first.')).toBeVisible();
  });

  test('should not send a challenge to the player’s own name', async () => {
    const asked = lichessChallenge.refusedAt(lichess, 429);
    await signedInOnline();
    await newGame.forFriend('ryan_d');

    await newGame.challenges();

    expect(await newGame.says('You can’t challenge yourself.')).toBeVisible();
    expect(asked).toEqual([]);
  });

  test('should not send a challenge to a name Lichess uses for its open challenges', async () => {
    const asked = lichessChallenge.refusedAt(lichess, 429);
    await signedInOnline();
    await newGame.forFriend('Open');

    await newGame.challenges();

    expect(await newGame.says('Lichess has no player named Open.')).toBeVisible();
    expect(asked).toEqual([]);
  });

  test('should not send a challenge to a name no Lichess player can have', async () => {
    await signedInOnline();
    await newGame.forFriend('..');

    await newGame.challenges();

    expect(await newGame.says('Lichess has no player named ...')).toBeVisible();
  });

  test('should not send a challenge to an open-challenge name a link brings', async () => {
    const asked = lichessChallenge.refusedAt(lichess, 429);
    await signedInAt(`${online}&games-friend=open`);

    await newGame.challenges();

    expect(await newGame.says('Lichess has no player named open.')).toBeVisible();
    expect(asked).toEqual([]);
  });

  test('should ask Lichess for the friend, color and clock chosen', async () => {
    const asked = lichessChallenge.refusedAt(lichess, 429);
    await signedInOnline();
    await newGame.playing('black');
    await newGame.forFriend(' iris_mori ');

    await newGame.challenges();

    await waitFor(() => expect(asked).toEqual([{
      friend: 'iris_mori', fields: {
        rated: 'false', color: 'black', keepAliveStream: 'true', 'clock.limit': '900', 'clock.increment': '0'
      }
    }]));
  });

  test('should send it on Enter in the friend’s field', async () => {
    const asked = lichessChallenge.refusedAt(lichess, 429);
    await signedInOnline();

    await newGame.forFriend('iris_mori{Enter}');

    expect(await newGame.says('Lichess is busy. Try again in a minute.')).toBeVisible();
    expect(asked).toHaveLength(1);
  });

  test('should send nothing with a clock too fast for Lichess', async () => {
    const asked = lichessChallenge.refusedAt(lichess, 429);
    await signedInAt(`${online}&games-friend=iris_mori&games-clock=whole&games-time=1&games-added=0`);

    await newGame.challenges();

    expect(await newGame.says('The clock is too fast for an online game. Open Clock to change it.')).toBeVisible();
    expect(asked).toEqual([]);
  });

  test('should mark Challenge unavailable with a clock too fast for Lichess', async () => {
    await signedInAt(`${online}&games-friend=iris_mori&games-clock=whole&games-time=1&games-added=0`);

    await newGame.says('The clock is too fast for an online game. Open Clock to change it.');

    expect(await newGame.challengeButton()).toHaveAttribute('aria-disabled', 'true');
  });

  test('should mark Challenge unavailable, with the focus still on it, until Lichess answers', async () => {
    const answer = lichessChallenge.answersAt(lichess);
    await signedInOnline();
    await newGame.forFriend('iris_mori');

    await newGame.challenges();

    await answer();
    expect(await newGame.challengeButton()).toHaveAttribute('aria-disabled', 'true');
    expect(await newGame.challengeButton()).toHaveFocus();
  });

  test('should keep to the friend it is asking for until Lichess answers', async () => {
    const answer = lichessChallenge.answersAt(lichess);
    await signedInOnline();
    await newGame.forFriend('iris_mori');
    await newGame.challenges();
    const body = await answer();
    await newGame.forFriend('tom_vale');

    await newGame.challenges();

    body.sends(lichessChallenge.sent);
    expect(await newGame.says('Sent to iris_mori. Waiting for them.')).toBeVisible();
  });

  test('should say nobody has the name when Lichess has no such player', async () => {
    followedPlayers.areRefused(500);
    lichessChallenge.refusedAt(lichess, 400);
    lichessChallenge.findsNoPlayerAt(lichess);
    await signedInOnline();
    await newGame.forFriend('nobody_here');

    await newGame.challenges();

    expect(await newGame.says('Lichess has no player named nobody_here.')).toBeVisible();
  });

  test('should take a refusal as the friend’s when the player follows them', async () => {
    lichessChallenge.refusedAt(lichess, 400);
    lichessChallenge.findsNoPlayerAt(lichess);
    await signedInWhileFollowing('iris_mori');
    await newGame.forFriend('iris_mori');

    await newGame.challenges();

    expect(await newGame.says('iris_mori is not accepting challenges.')).toBeVisible();
  });

  test('should send a friend the player follows under the capitals of their list', async () => {
    lichessChallenge.refusedAt(lichess, 400);
    lichessChallenge.findsNoPlayerAt(lichess);
    await signedInWhileFollowing('iris_mori');
    await newGame.forFriend('IRIS_Mori');

    await newGame.challenges();

    expect(await newGame.says('iris_mori is not accepting challenges.')).toBeVisible();
  });

  test('should turn away a name off the player’s list, and ask Lichess nothing', async () => {
    const asked = lichessChallenge.refusedAt(lichess, 429);
    await signedInWhileFollowing('tom_vale');
    await newGame.forFriend('nobody_here');

    await newGame.challenges();

    expect(await newGame.says('nobody_here is not in your list. Follow them on the Friends tab first.'))
      .toBeVisible();
    expect(asked).toEqual([]);
  });

  test('should look up a name challenged while the player’s list is still coming', async () => {
    const {next} = followedPlayers.areHeld();
    lichessChallenge.refusedAt(lichess, 400);
    lichessChallenge.findsNoPlayerAt(lichess);
    await signedInOnline();
    await newGame.forFriend('nobody_here');
    await newGame.challenges();

    (await next()).lets(followedPlayers.linesOf([followedPlayers.someone('tom_vale', 1611)]));

    expect(await newGame.says('Lichess has no player named nobody_here.')).toBeVisible();
  });

  test('should look a name up when Lichess stopped before the end of the player’s list', async () => {
    followedPlayers.areCutShort([followedPlayers.someone('iris_mori', 1498)]);
    lichessChallenge.refusedAt(lichess, 400);
    lichessChallenge.findsNoPlayerAt(lichess);
    await signedInOnline();
    await waitFor(async () => expect(await newGame.suggested()).toEqual(['iris_mori']));
    await newGame.forFriend('nobody_here');

    await newGame.challenges();

    expect(await newGame.says('Lichess has no player named nobody_here.')).toBeVisible();
  });

  test('should tell the player when their sign-in has ended', async () => {
    lichessChallenge.refusedAt(lichess, 401);
    await signedInOnline();
    await newGame.forFriend('iris_mori');

    await newGame.challenges();

    expect(await signIn.says('Your Lichess sign-in has ended. Sign in again.')).toBeVisible();
    expect(await newGame.says('Playing online needs you signed in.')).toBeVisible();
  });

  test('should move the focus to Sign in to play when the player’s sign-in has ended', async () => {
    lichessChallenge.refusedAt(lichess, 401);
    await signedInOnline();
    await newGame.forFriend('iris_mori');

    await newGame.challenges();

    expect(await newGame.signInToPlay()).toHaveFocus();
  });
});

describe('the names in the player’s list, on the New game card', () => {
  test('should be suggested once the player chooses online', async () => {
    await signedInOnline();

    await waitFor(async () => expect(await newGame.suggested()).toEqual(['iris_mori', 'tom_vale']));
  });

  test('should be asked for again when the Friends tab opens after Lichess did not send them', async () => {
    const {next} = followedPlayers.areHeld();
    followedPlayers.areAround({});
    followedPlayers.playedAt({});
    await signedInOnline();
    (await next()).lets(new Response(null, {status: 500}));

    await friendsTab.opens('Friends');
    (await next(2)).lets(followedPlayers.linesOf([followedPlayers.someone('iris_mori', 1498)]));

    expect(await friendsTab.row('iris_mori')).toBeVisible();
  });

  test('should not be asked for while the game is against the computer', async () => {
    const {asked, next} = followedPlayers.areHeld();
    await signIn.signsIn(true);
    await newGame.forOnePlayer();

    expect(asked()).toEqual([]);
    await newGame.forTwoPlayers();
    await newGame.online();
    await next();
    expect(asked()).toHaveLength(1);
  });

  test('should not hold back a player who has not let the site read them', async () => {
    const asked = lichessChallenge.refusedAt(lichess, 429);
    const browser = signIn.siteBrowser();
    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp', ['board:play']);
    signIn.gamesAt(`${online}&games-friend=zed_zed`, signIn.asItIs, browser);

    await newGame.challenges();

    await waitFor(() => expect(asked).toHaveLength(1));
  });
});

describe('challenging a friend from the Friends tab', () => {
  beforeEach(() => {
    lichessSearch.finds({});
    followedPlayers.areAt([followedPlayers.someone('iris_mori'), followedPlayers.someone('tom_vale')]);
    followedPlayers.areAround({});
    followedPlayers.playedAt({});
  });

  test('should open the New game card for two players online, with that friend', async () => {
    await signedInAt(`${friendsTab.address}&games-friends-search=iri&games-players=1&games-color=black`);

    await friendsTab.challenges('iris_mori');

    expect(await newGame.friendField()).toHaveValue('iris_mori');
    expect(signIn.address())
      .toBe(`${Paths.games}?games-color=black&games-where=online&games-friend=iris_mori#chess-play`);
  });

  test('should take news of a challenge that is over off the card', async () => {
    lichessChallenge.refusedAt(lichess, 400);
    await signedInWhileFollowing('tom_vale', 'iris_mori');
    await newGame.forFriend('tom_vale');
    await newGame.challenges();
    await newGame.says('tom_vale is not accepting challenges.');
    await friendsTab.opens('Friends');

    await friendsTab.challenges('iris_mori');

    expect(await newGame.friendField()).toHaveValue('iris_mori');
    expect(await newGame.said()).toBe('');
  });

  test('should leave the news on this card when the friend opens in a new tab', async () => {
    lichessChallenge.refusedAt(lichess, 400);
    await signedInWhileFollowing('tom_vale', 'iris_mori');
    await newGame.forFriend('tom_vale');
    await newGame.challenges();
    await newGame.says('tom_vale is not accepting challenges.');
    await friendsTab.opens('Friends');

    await friendsTab.challengesInANewTab('iris_mori');
    await friendsTab.opens('Games');

    expect(await newGame.says('tom_vale is not accepting challenges.')).toBeVisible();
  });

  test('should leave a challenge to someone else waiting, and say so', async () => {
    const {body} = await isWaitingFor('tom_vale');
    await friendsTab.opens('Friends');

    await friendsTab.challenges('iris_mori');

    expect(await newGame.friendField()).toHaveValue('iris_mori');
    expect(await newGame.says('Sent to tom_vale. Waiting for them.')).toBeVisible();
    expect(body.isLetGo()).toBe(false);
  });
});

describe('a challenge that waits for a friend', () => {
  test('should offer the game once they accept', async () => {
    lichessGame.streamsAt(lichess);
    const {body} = await isWaitingFor();

    body.sends({done: 'accepted'});

    expect(await newGame.says('Sent to iris_mori. They accepted.')).toBeVisible();
    await newGame.goesToTheGame();
    expect(signIn.address()).toBe(`${Paths.games}?games-board=Xe0KZgVJ#chess-game`);
  });

  test('should say there is a link to the game with the news that they accepted', async () => {
    const {body} = await isWaitingFor();

    body.sends({done: 'accepted'});

    expect(await newGame.gameLinkSaid()).toBeVisible();
  });

  test('should offer no game while it waits', async () => {
    await isWaitingFor();

    expect(newGame.gameLinkIfAny()).not.toBeInTheDocument();
  });

  test('should still wait after a look at the Friends tab', async () => {
    followedPlayers.areAround({});
    followedPlayers.playedAt({});
    const {body} = await isWaitingFor();
    await friendsTab.opens('Friends');
    await friendsTab.opens('Games');

    await newGame.online();

    expect(await newGame.says('Sent to iris_mori. Waiting for them.')).toBeVisible();
    expect(body.isLetGo()).toBe(false);
  });

  test('should let the challenge go when the player chooses a game here', async () => {
    const {body} = await isWaitingFor();

    await newGame.local();
    await newGame.online();

    expect(body.isLetGo()).toBe(true);
    expect(await newGame.said()).toBe('');
  });

  test('should let the challenge go when the player chooses another kind of game', async () => {
    const {body} = await isWaitingFor();

    await newGame.forOnePlayer();
    await newGame.forTwoPlayers();

    expect(body.isLetGo()).toBe(true);
    expect(await newGame.said()).toBe('');
  });

  test('should say so, and send nothing more, when the same friend is challenged again', async () => {
    const {body} = await isWaitingFor();

    await newGame.challenges();

    expect(await newGame.says('Your challenge to iris_mori is still waiting.')).toBeVisible();
    expect(body.isLetGo()).toBe(false);
  });

  test('should be let go for a challenge to another friend, whose news the card then follows', async () => {
    const {answer, body} = await isWaitingFor();
    await newGame.forFriend('tom_vale');

    await newGame.challenges();

    const toTom = await answer(2);
    toTom.sends({...lichessChallenge.sent, id: 'tomsGame'});
    expect(await newGame.says('Sent to tom_vale. Waiting for them.')).toBeVisible();
    expect(body.isLetGo()).toBe(true);
  });

  test('should change nothing on the card as its line breaks for the next challenge', async () => {
    const {answer, body} = await isWaitingFor();
    await newGame.forFriend('tom_vale');

    await newGame.challenges();

    await waitFor(() => expect(body.isLetGo()).toBe(true));
    await answer(2);
    expect(await newGame.says('Asking Lichess to send your challenge.')).toBeVisible();
  });

  test('should offer no earlier game beside a word about the friend', async () => {
    const {body} = await isWaitingFor();
    body.sends({done: 'accepted'});
    await newGame.says('Sent to iris_mori. They accepted.');
    await newGame.forFriend(' ');

    await newGame.challenges();

    expect(await newGame.says('Choose a friend first.')).toBeVisible();
    expect(newGame.gameLinkIfAny()).not.toBeInTheDocument();
  });

  test('should say nothing to another player who takes the seat', async () => {
    const {visit} = await isWaitingFor();

    signIn.keptByAnotherTab(visit, 'Grace', 'lio_gracesOwn');

    expect(await signIn.player('Grace')).toBeVisible();
    expect(await newGame.said()).toBe('');
  });

  test('should let the challenge go when another player takes the seat', async () => {
    const {visit, body} = await isWaitingFor();

    signIn.keptByAnotherTab(visit, 'Grace', 'lio_gracesOwn');

    expect(await signIn.player('Grace')).toBeVisible();
    await waitFor(() => expect(body.isLetGo()).toBe(true));
  });

  test('should leave nothing on the card when the player signs out', async () => {
    const {body} = await isWaitingFor();
    signIn.accessTaken();
    await signIn.opensTheAccount();

    await signIn.signsOut();

    expect(await newGame.says('Playing online needs you signed in.')).toBeVisible();
    expect(body.isLetGo()).toBe(true);
  });

  test('should be let go when the player opens a board', async () => {
    const answer = lichessChallenge.answersAt(lichess);
    const {page, closes, visitsAgain} = await signIn.signsIn(true);
    keptGames.writeTo(page, {type: 'local', id: 'kept', lastPlayed: 1, moves: [{from: 'e2', to: 'e4'}]});
    closes();
    visitsAgain(online);
    await newGame.forFriend('iris_mori');
    await newGame.challenges();
    const body = await answer();
    body.sends(lichessChallenge.sent);
    await newGame.says('Sent to iris_mori. Waiting for them.');

    await chessDashboard.continuesTheFirst();

    await chessBoard.gameFound();
    await waitFor(() => expect(body.isLetGo()).toBe(true));
  });
});

describe('a challenge that is over', () => {
  const isDeclined = async (): Promise<void> => {
    const {body} = await isWaitingFor();
    body.sends({done: 'declined'});
    await newGame.says('Sent to iris_mori. They declined.');
  };

  test('should be off the card after a change of where and back', async () => {
    await isDeclined();

    await newGame.local();
    await newGame.online();

    expect(await newGame.said()).toBe('');
  });

  test('should be off the card after a change of players and back', async () => {
    await isDeclined();

    await newGame.forOnePlayer();
    await newGame.forTwoPlayers();

    expect(await newGame.said()).toBe('');
  });
});
