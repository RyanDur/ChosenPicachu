import {ClockChoices} from '../../clock';
import {amountsTyped} from '../amountsTyped';

const shownAt = (time: number): ClockChoices =>
  ({'games-clock': 'whole', 'games-time': time, 'games-unit': 'minutes', 'games-added': 0, 'games-days': 1});

const typed = (time: number) => amountsTyped.timeTyped({unit: 'minutes', typed: time});

const writeStarted = (time: number) => amountsTyped.writeStarted({amounts: {'games-time': time}});

const replacedWith = (time: number) =>
  amountsTyped.addressChanged({visit: `replaced with ${time}`, shown: shownAt(time), replaced: true});

const wentBackTo = (time: number) =>
  amountsTyped.addressChanged({visit: `back at ${time}`, shown: shownAt(time), replaced: false});

const after = (...changes: Parameters<typeof amountsTyped.reduce>[1][]) =>
  changes.reduce(amountsTyped.reduce, amountsTyped.initial('first visit'));

describe('a time typed while the one before it is written to the address', () => {
  test('should stay once the address shows the one written', () => {
    expect(after(typed(100), writeStarted(100), typed(101), replacedWith(100)).unwritten).toEqual({'games-time': 101});
  });

  test('should stay once the address shows an earlier write, with a later one still on its way', () => {
    const twoOnTheirWay = after(typed(100), writeStarted(100), typed(101), writeStarted(101), typed(102),
      replacedWith(100));

    expect(twoOnTheirWay.unwritten).toEqual({'games-time': 102});
  });

  test('should stay once the address shows the later of two writes', () => {
    const bothArrived = after(typed(100), writeStarted(100), typed(101), writeStarted(101), typed(102),
      replacedWith(100), replacedWith(101));

    expect(bothArrived.unwritten).toEqual({'games-time': 102});
  });

  test('should go when the reader goes back to another time', () => {
    expect(after(typed(100), writeStarted(100), typed(101), wentBackTo(30)).unwritten).toBeUndefined();
  });

  test('should go when the reader goes back to an address with the same time as the one written', () => {
    expect(after(typed(100), writeStarted(100), typed(101), wentBackTo(100)).unwritten).toBeUndefined();
  });

  test('should go when the address is replaced with a time that was on its way before the reader went back', () => {
    const wentBack = after(typed(100), writeStarted(100), wentBackTo(30));

    expect([typed(40), replacedWith(100)].reduce(amountsTyped.reduce, wentBack).unwritten).toBeUndefined();
  });

  test('should still say it met the most Lichess takes, once the address shows the one written', () => {
    const typedOneEightOne = after(typed(1), typed(18), writeStarted(18), typed(181), replacedWith(18));

    expect(typedOneEightOne.unwritten).toEqual({'games-time': 180});
    expect(amountsTyped.limitsSaid(typedOneEightOne)).toBe('Lichess takes up to 180 minutes, so this is set to 180.');
  });
});

describe('a time written to the address with nothing typed since', () => {
  test('should leave nothing to write once the address shows it', () => {
    expect(after(typed(100), writeStarted(100), replacedWith(100)).unwritten).toBeUndefined();
  });
});
