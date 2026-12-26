import {Chat} from '../../lichess';
import {saying} from '../saying';

type Line = Chat['lines'][number];

const mine = (text: string): Line => ({by: 'player', text, learned: 0});

const theirs = (text: string): Line => ({by: 'opponent', text, learned: 0});

const line = saying.lineAfter({lines: [mine('hi')]}, 'good luck');

const typed = saying.typing(saying.nothingSaid, 'good luck');

const fromEarlierInTheLog = {atItsEnd: false};

const fromTheLogsEnd = {atItsEnd: true};

const sent = saying.sending(typed, line, fromEarlierInTheLog);

const taken = saying.taken(sent, line);

const unheard = saying.unheard(taken);

describe('a line on its way to Lichess', () => {
  test('should be out until Lichess shows it', () => {
    expect(saying.isOut(sent)).toBe(true);
  });

  test('should still be out when Lichess says ok, since it says so of a line it drops too', () => {
    expect(saying.isOut(taken)).toBe(true);
  });

  test('should be back once the chat holds it', () => {
    const heard = saying.heard(taken, {lines: [mine('hi'), mine('good luck')]});

    expect(saying.isOut(heard)).toBe(false);
    expect(heard.typed).toBe('');
  });

  test('should be back even when Lichess has lowered its capitals', () => {
    const loud = saying.lineAfter({lines: []}, 'GOOD LUCK');

    expect(saying.isOut(saying.heard(saying.sending(saying.nothingSaid, loud, fromTheLogsEnd), {lines: [mine('good luck')]}))).toBe(false);
  });

  test('should still be out when the opponent says something meanwhile', () => {
    const heard = saying.heard(taken, {lines: [mine('hi'), theirs('hello')]});

    expect(saying.isOut(heard)).toBe(true);
    expect(heard.typed).toBe('good luck');
  });

  test('should still be out when the player says something else meanwhile', () => {
    const heard = saying.heard(taken, {lines: [mine('hi'), mine('hello')]});

    expect(saying.isOut(heard)).toBe(true);
    expect(heard.typed).toBe('good luck');
  });

  test('should still be out when only an earlier line says the same', () => {
    const again = saying.lineAfter({lines: [mine('gg')]}, 'gg');

    expect(saying.isOut(saying.heard(saying.sending(saying.nothingSaid, again, fromTheLogsEnd), {lines: [mine('gg')]}))).toBe(true);
  });

  test('should be back once a second line says the same as an earlier one', () => {
    const again = saying.lineAfter({lines: [mine('gg')]}, 'gg');

    expect(saying.isOut(saying.heard(saying.sending(saying.nothingSaid, again, fromTheLogsEnd), {lines: [mine('gg'), mine('gg')]})))
      .toBe(false);
  });

  test('should hold back no other line once it is back', () => {
    const back = saying.heard(taken, {lines: [mine('hi'), mine('good luck')]});
    const next = saying.lineAfter({lines: [mine('hi'), mine('good luck')]}, 'have fun');

    expect(saying.isOut(saying.sending(back, next, fromEarlierInTheLog))).toBe(true);
  });
});

describe('a line sent while earlier lines may be missing', () => {
  const inPart = saying.lineAfter({lines: [], missing: 'silent'}, 'good luck');

  const out = saying.taken(saying.sending(typed, inPart, fromTheLogsEnd), inPart);

  const answered = saying.heard(out, {lines: [mine('good luck')]});

  test('should still be out when an earlier line said the same', () => {
    expect(saying.isOut(answered)).toBe(true);
    expect(answered.typed).toBe('good luck');
  });

  test('should be back once one more line says the same after that', () => {
    expect(saying.isOut(saying.heard(answered, {lines: [mine('good luck'), mine('good luck')]}))).toBe(false);
  });

  test('should be back when it arrives before Lichess has answered for the earlier lines', () => {
    expect(saying.isOut(saying.heard(out, {lines: [mine('good luck')], missing: 'silent'}))).toBe(false);
  });

  test('should come back late, counted from the answer for the earlier lines', () => {
    const late = saying.heard(saying.unheard(answered), {lines: [mine('good luck'), mine('good luck')]});

    expect(saying.whyNot(late).orNull()).toBeNull();
  });

  test('should not be back when Lichess says ok after it answered for the earlier lines', () => {
    const okAfter = saying.taken(saying.heard(saying.sending(typed, inPart, fromTheLogsEnd), {lines: [mine('good luck')]}), inPart);

    expect(saying.isOut(saying.heard(okAfter, {lines: [mine('good luck'), theirs('hi')]}))).toBe(true);
  });
});

describe('a line Lichess did not take', () => {
  test('should still be there to send again', () => {
    expect(saying.notTaken(sent, line, 'busy').typed).toBe('good luck');
  });

  test('should say why', () => {
    expect(saying.whyNot(saying.notTaken(sent, line, 'busy')).orNull()).toBe('busy');
  });

  test('should no longer be out, so it can be sent again', () => {
    expect(saying.isOut(saying.notTaken(sent, line, 'busy'))).toBe(false);
  });

  test('should no longer say why while it is sent again', () => {
    const again = saying.sending(saying.notTaken(sent, line, 'busy'), line, fromEarlierInTheLog);

    expect(saying.whyNot(again).orNull()).toBeNull();
  });
});

describe('a line that never went, when the player says the same elsewhere', () => {
  const shown = {lines: [mine('hi'), mine('good luck')]};

  test('should still be refused when Lichess was busy', () => {
    const refused = saying.notTaken(sent, line, 'busy');

    expect(saying.heard(refused, shown)).toBe(refused);
  });

  test('should still be refused when Lichess refused it', () => {
    const refused = saying.notTaken(sent, line, 'refused');

    expect(saying.heard(refused, shown)).toBe(refused);
  });

  test('should still be refused when the player had signed out', () => {
    const refused = saying.notTaken(sent, line, 'signedOut');

    expect(saying.heard(refused, shown)).toBe(refused);
  });

  test('should still be refused when the sign-in had ended', () => {
    const refused = saying.notTaken(sent, line, 'signInEnded');

    expect(saying.heard(refused, shown)).toBe(refused);
  });
});

describe('a line Lichess did not answer for', () => {
  test('should come back after all when it is late', () => {
    const late = saying.heard(saying.notTaken(sent, line, 'silent'), {lines: [mine('hi'), mine('good luck')]});

    expect(saying.whyNot(late).orNull()).toBeNull();
    expect(late.typed).toBe('');
  });
});

describe('a line Lichess said ok to and never showed', () => {
  test('should be waited for once Lichess has said ok', () => {
    expect(saying.isWaitedFor(taken)).toBe(true);
  });

  test('should not be waited for before Lichess answers', () => {
    expect(saying.isWaitedFor(sent)).toBe(false);
  });

  test('should be unheard when the wait runs out', () => {
    expect(saying.whyNot(unheard).orNull()).toBe('unheard');
    expect(saying.isOut(unheard)).toBe(false);
  });

  test('should come back after all when it is late', () => {
    const late = saying.heard(unheard, {lines: [mine('hi'), mine('good luck')]});

    expect(saying.whyNot(late).orNull()).toBeNull();
    expect(late.typed).toBe('');
  });

  test('should leave what the player has typed since when it is late', () => {
    const typedSince = saying.typing(unheard, 'are you there?');

    expect(saying.heard(typedSince, {lines: [mine('hi'), mine('good luck')]}).typed).toBe('are you there?');
  });
});

describe('an answer that comes after its line did', () => {
  const back = saying.heard(sent, {lines: [mine('hi'), mine('good luck')]});

  const next = saying.lineAfter({lines: [mine('hi'), mine('good luck')]}, 'have fun');

  test('should change nothing when no other line is out', () => {
    expect(saying.whyNot(saying.notTaken(back, line, 'silent')).orNull()).toBeNull();
  });

  test('should say nothing of the next line', () => {
    const nextOut = saying.sending(back, next, fromEarlierInTheLog);

    expect(saying.isOut(saying.notTaken(nextOut, line, 'silent'))).toBe(true);
    expect(saying.isWaitedFor(saying.taken(nextOut, line))).toBe(false);
  });
});

describe('the chat log following a line the player sent', () => {
  test('should follow it once it is sent', () => {
    expect(saying.logFollowsTheLine(sent)).toBe(true);
  });

  test('should not follow it when it is sent from the log’s end, which keeps the newest line in view', () => {
    expect(saying.logFollowsTheLine(saying.sending(typed, line, fromTheLogsEnd))).toBe(false);
  });

  test('should still follow it once Lichess says ok', () => {
    expect(saying.logFollowsTheLine(taken)).toBe(true);
  });

  test('should stop once the chat holds it', () => {
    expect(saying.logFollowsTheLine(saying.heard(taken, {lines: [mine('hi'), mine('good luck')]}))).toBe(false);
  });

  test('should stop once Lichess refuses it', () => {
    expect(saying.logFollowsTheLine(saying.notTaken(sent, line, 'refused'))).toBe(false);
  });

  test('should stop once Lichess never shows it in time', () => {
    expect(saying.logFollowsTheLine(unheard)).toBe(false);
  });

  test('should stop once the reader moves in the log', () => {
    expect(saying.logFollowsTheLine(saying.logStopsFollowing(sent))).toBe(false);
  });

  test('should follow again when the player sends after moving in the log', () => {
    const arrived = saying.heard(saying.logStopsFollowing(sent), {lines: [mine('hi'), mine('good luck')]});
    const next = saying.lineAfter({lines: [mine('hi'), mine('good luck')]}, 'have fun');

    const sentAgain = saying.sending(arrived, next, fromEarlierInTheLog);

    expect(saying.logFollowsTheLine(sentAgain)).toBe(true);
  });

  test('should keep following the next line when Lichess says ok to the one before it late', () => {
    const arrived = saying.heard(sent, {lines: [mine('hi'), mine('good luck')]});
    const next = saying.lineAfter({lines: [mine('hi'), mine('good luck')]}, 'have fun');
    const nextOut = saying.sending(arrived, next, fromEarlierInTheLog);

    expect(saying.logFollowsTheLine(saying.taken(nextOut, line))).toBe(true);
  });

  test('should stay where the reader left it when a second line is sent while the first is out', () => {
    const next = saying.lineAfter({lines: [mine('hi')]}, 'have fun');
    const sentFromTheEnd = saying.sending(typed, line, fromTheLogsEnd);

    expect(saying.logFollowsTheLine(saying.sending(sentFromTheEnd, next, fromEarlierInTheLog))).toBe(false);
  });

  test('should keep following while only the opponent speaks', () => {
    expect(saying.logFollowsTheLine(saying.heard(taken, {lines: [mine('hi'), theirs('thanks')]}))).toBe(true);
  });
});
