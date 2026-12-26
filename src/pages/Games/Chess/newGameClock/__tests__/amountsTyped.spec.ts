import {ClockChoices} from '../../clock';
import {amountsTyped} from '../amountsTyped';

const shownAt = (time: number): ClockChoices =>
  ({'games-clock': 'whole', 'games-time': time, 'games-unit': 'minutes', 'games-added': 0, 'games-days': 1});

const typed = (time: number) => amountsTyped.timeTyped({unit: 'minutes', typed: time});

const writtenAt100WhileTyping101 = [typed(100), amountsTyped.written(), typed(101)]
  .reduce(amountsTyped.reduce, amountsTyped.initial('first visit'));

describe('a time typed while the one before it is written to the address', () => {
  test('should stay once the address shows the one written', () => {
    const arrived = amountsTyped.reduce(writtenAt100WhileTyping101,
      amountsTyped.addressChanged({visit: 'written', shown: shownAt(100)}));

    expect(arrived.unwritten).toEqual({'games-time': 101});
  });

  test('should go when the address moves to another time, as Back does', () => {
    const wentBack = amountsTyped.reduce(writtenAt100WhileTyping101,
      amountsTyped.addressChanged({visit: 'earlier', shown: shownAt(30)}));

    expect(wentBack.unwritten).toBeUndefined();
  });
});

describe('a time written to the address with nothing typed since', () => {
  test('should leave nothing to write once the address shows it', () => {
    const writtenAt100 = [typed(100), amountsTyped.written()]
      .reduce(amountsTyped.reduce, amountsTyped.initial('first visit'));

    const arrived = amountsTyped.reduce(writtenAt100, amountsTyped.addressChanged({visit: 'written', shown: shownAt(100)}));

    expect(arrived.unwritten).toBeUndefined();
  });
});
