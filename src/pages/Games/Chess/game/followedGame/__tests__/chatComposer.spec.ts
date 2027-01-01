import {Chat} from '@components/lichess/followedGame';
import {chatComposer} from '../chatComposer';

type Line = Chat['lines'][number];

const mine = (text: string): Line => ({by: 'player', text, orderLearned: 0});

const theirs = (text: string): Line => ({by: 'opponent', text, orderLearned: 0});

const line = chatComposer.lineAfter({lines: [mine('hi')]}, 'good luck');

const typed = chatComposer.typing(chatComposer.nothingSaid, 'good luck');

const sent = chatComposer.sending(typed, line);

const taken = chatComposer.taken(sent, line);

const unheard = chatComposer.unheard(taken);

describe('a line on its way to Lichess', () => {
  test('should be out until Lichess shows it', () => {
    expect(chatComposer.isOut(sent)).toBe(true);
  });

  test('should still be out when Lichess says ok, since it says so of a line it drops too', () => {
    expect(chatComposer.isOut(taken)).toBe(true);
  });

  test('should still be out when a second new line comes before Lichess says ok', () => {
    const shown = chatComposer.heard(sent, {lines: [mine('hi'), mine('gg')]});
    const shownTwo = chatComposer.heard(shown, {lines: [mine('hi'), mine('gg'), mine('good luck')]});

    expect(chatComposer.isOut(shownTwo)).toBe(true);
  });

  test('should be back once the chat holds it', () => {
    const heard = chatComposer.heard(taken, {lines: [mine('hi'), mine('good luck')]});

    expect(chatComposer.isOut(heard)).toBe(false);
    expect(heard.typed).toBe('');
  });

  test('should still be out when the opponent says something meanwhile', () => {
    const heard = chatComposer.heard(taken, {lines: [mine('hi'), theirs('hello')]});

    expect(chatComposer.isOut(heard)).toBe(true);
    expect(heard.typed).toBe('good luck');
  });

  test('should hold back no other line once it is back', () => {
    const back = chatComposer.heard(taken, {lines: [mine('hi'), mine('good luck')]});
    const next = chatComposer.lineAfter({lines: [mine('hi'), mine('good luck')]}, 'have fun');

    expect(chatComposer.isOut(chatComposer.sending(back, next))).toBe(true);
  });
});

describe('a line sent while earlier lines may be missing', () => {
  const inPart = chatComposer.lineAfter({lines: [], missing: 'silent'}, 'good luck');

  const out = chatComposer.taken(chatComposer.sending(typed, inPart), inPart);

  const answered = chatComposer.heard(out, {lines: [mine('hi')]});

  test('should still be out when Lichess answers with what the player said before', () => {
    expect(chatComposer.isOut(answered)).toBe(true);
    expect(answered.typed).toBe('good luck');
  });

  test('should be back once one more line of theirs comes after that', () => {
    expect(chatComposer.isOut(chatComposer.heard(answered, {lines: [mine('hi'), mine('good luck')]}))).toBe(false);
  });

  test('should be back when it arrives before Lichess has answered for the earlier lines', () => {
    expect(chatComposer.isOut(chatComposer.heard(out, {lines: [mine('good luck')], missing: 'silent'}))).toBe(false);
  });

  test('should be back on the ok when it arrived first, and the earlier lines came between', () => {
    const shown = chatComposer.heard(chatComposer.sending(typed, inPart), {lines: [mine('good luck')], missing: 'silent'});
    const whole = chatComposer.heard(shown, {lines: [mine('hi'), mine('good luck')]});

    expect(chatComposer.isOut(chatComposer.taken(whole, inPart))).toBe(false);
  });

  test('should come back late, counted from the answer for the earlier lines', () => {
    const late = chatComposer.heard(chatComposer.unheard(answered), {lines: [mine('hi'), mine('good luck')]});

    expect(chatComposer.unsaidReason(late).orNull()).toBeNull();
  });

  test('should not be back when Lichess says ok after it answered for the earlier lines', () => {
    const okAfter = chatComposer.taken(chatComposer.heard(chatComposer.sending(typed, inPart), {lines: [mine('hi')]}), inPart);

    expect(chatComposer.isOut(chatComposer.heard(okAfter, {lines: [mine('hi'), theirs('hi')]}))).toBe(true);
  });
});

describe('a line Lichess did not take', () => {
  test('should still be there to send again', () => {
    expect(chatComposer.notTaken(sent, line, 'busy').typed).toBe('good luck');
  });

  test('should say why', () => {
    expect(chatComposer.unsaidReason(chatComposer.notTaken(sent, line, 'busy')).orNull()).toBe('busy');
  });

  test('should no longer be out, so it can be sent again', () => {
    expect(chatComposer.isOut(chatComposer.notTaken(sent, line, 'busy'))).toBe(false);
  });

  test('should no longer say why while it is sent again', () => {
    const again = chatComposer.sending(chatComposer.notTaken(sent, line, 'busy'), line);

    expect(chatComposer.unsaidReason(again).orNull()).toBeNull();
  });
});

describe('a line that never went, when the player says the same elsewhere', () => {
  const shown = {lines: [mine('hi'), mine('good luck')]};

  test('should still be refused when Lichess was busy', () => {
    const refused = chatComposer.notTaken(sent, line, 'busy');

    expect(chatComposer.heard(refused, shown)).toBe(refused);
  });

  test('should still be refused when Lichess refused it', () => {
    const refused = chatComposer.notTaken(sent, line, 'refused');

    expect(chatComposer.heard(refused, shown)).toBe(refused);
  });

  test('should still be refused when the player had signed out', () => {
    const refused = chatComposer.notTaken(sent, line, 'signedOut');

    expect(chatComposer.heard(refused, shown)).toBe(refused);
  });

  test('should still be refused when the sign-in had ended', () => {
    const refused = chatComposer.notTaken(sent, line, 'signInEnded');

    expect(chatComposer.heard(refused, shown)).toBe(refused);
  });
});

describe('a line Lichess did not answer for', () => {
  test('should count as sent when a new line of the player’s had come', () => {
    const shown = chatComposer.heard(sent, {lines: [mine('hi'), mine('good luck')]});
    const silent = chatComposer.notTaken(shown, line, 'silent');

    expect(chatComposer.unsaidReason(silent).orNull()).toBeNull();
    expect(silent.typed).toBe('');
  });

  test('should come back after all when it is late', () => {
    const late = chatComposer.heard(chatComposer.notTaken(sent, line, 'silent'), {lines: [mine('hi'), mine('good luck')]});

    expect(chatComposer.unsaidReason(late).orNull()).toBeNull();
    expect(late.typed).toBe('');
  });
});

describe('a line Lichess said ok to and never showed', () => {
  test('should be waited for once Lichess has said ok', () => {
    expect(chatComposer.isWaitedFor(taken)).toBe(true);
  });

  test('should not be waited for before Lichess answers', () => {
    expect(chatComposer.isWaitedFor(sent)).toBe(false);
  });

  test('should be unheard when the wait runs out', () => {
    expect(chatComposer.unsaidReason(unheard).orNull()).toBe('unheard');
    expect(chatComposer.isOut(unheard)).toBe(false);
  });

  test('should come back after all when it is late', () => {
    const late = chatComposer.heard(unheard, {lines: [mine('hi'), mine('good luck')]});

    expect(chatComposer.unsaidReason(late).orNull()).toBeNull();
    expect(late.typed).toBe('');
  });

  test('should leave what the player has typed since when it is late', () => {
    const typedSince = chatComposer.typing(unheard, 'are you there?');

    expect(chatComposer.heard(typedSince, {lines: [mine('hi'), mine('good luck')]}).typed).toBe('are you there?');
  });
});

describe('an answer that comes after its line is back', () => {
  const back = chatComposer.heard(taken, {lines: [mine('hi'), mine('good luck')]});

  const next = chatComposer.lineAfter({lines: [mine('hi'), mine('good luck')]}, 'have fun');

  test('should change nothing when no other line is out', () => {
    expect(chatComposer.unsaidReason(chatComposer.notTaken(back, line, 'silent')).orNull()).toBeNull();
  });

  test('should say nothing of the next line', () => {
    const nextOut = chatComposer.sending(back, next);

    expect(chatComposer.isOut(chatComposer.notTaken(nextOut, line, 'silent'))).toBe(true);
    expect(chatComposer.isWaitedFor(chatComposer.taken(nextOut, line))).toBe(false);
  });
});
