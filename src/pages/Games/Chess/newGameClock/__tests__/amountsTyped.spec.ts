import {clockInTheAddress} from '../../clock';
import {amountsTyped} from '../amountsTyped';

const shown = clockInTheAddress.atFirst;

const first = amountsTyped.initial('visit-1');
const timeEmptied = amountsTyped.reduce(first, amountsTyped.amountEmptied({amount: 'games-time'}));

describe('an amount the player empties', () => {
  test('should be empty once the player empties it', () => {
    expect(timeEmptied.emptied).toEqual(['games-time']);
  });

  test('should fill again when the player types a number', () => {
    expect(amountsTyped.reduce(timeEmptied, amountsTyped.timeTyped({unit: 'minutes', typed: 5})).emptied).toEqual([]);
  });

  test('should fill again when the player leaves the field', () => {
    expect(amountsTyped.reduce(timeEmptied, amountsTyped.fieldLeft()).emptied).toEqual([]);
  });

  test('should count an emptied added amount as nothing added', () => {
    const added = amountsTyped.reduce(first, amountsTyped.addedTyped({typed: 99}));
    const emptied = amountsTyped.reduce(added, amountsTyped.amountEmptied({amount: 'games-added'}));
    expect(emptied.unwritten?.['games-added']).toBe(0);
  });

  test('should take away the limit an emptied added amount had met', () => {
    const added = amountsTyped.reduce(first, amountsTyped.addedTyped({typed: 99}));
    expect(amountsTyped.reduce(added, amountsTyped.amountEmptied({amount: 'games-added'})).limitsMet.added).toBe('none');
  });

  test('should leave the other amount as it was', () => {
    expect(amountsTyped.reduce(timeEmptied, amountsTyped.addedTyped({typed: 3})).emptied).toEqual(['games-time']);
  });

  test('should stay empty when its own write replaces the address', () => {
    const addedEmptied = amountsTyped.reduce(first, amountsTyped.amountEmptied({amount: 'games-added'}));
    const wrote = amountsTyped.reduce(addedEmptied, amountsTyped.written());
    const written = {...shown, 'games-added': 0};
    expect(amountsTyped.reduce(wrote, amountsTyped.addressChanged({visit: 'visit-2', shown: written})).emptied)
      .toEqual(['games-added']);
  });

  test('should fill again when another address happens to hold what was typed', () => {
    const addedEmptied = amountsTyped.reduce(first, amountsTyped.amountEmptied({amount: 'games-added'}));
    const elsewhere = {...shown, 'games-added': 0};
    expect(amountsTyped.reduce(addedEmptied, amountsTyped.addressChanged({visit: 'visit-2', shown: elsewhere})).emptied)
      .toEqual([]);
  });

  test('should count an emptied time as the time the address holds', () => {
    const typed = amountsTyped.reduce(first, amountsTyped.timeTyped({unit: 'minutes', typed: 1}));
    expect(amountsTyped.reduce(typed, amountsTyped.amountEmptied({amount: 'games-time'})).unwritten?.['games-time'])
      .toBeUndefined();
  });

  test('should leave nothing to write when the emptied time was all that was typed', () => {
    const typed = amountsTyped.reduce(first, amountsTyped.timeTyped({unit: 'minutes', typed: 1}));
    expect(amountsTyped.reduce(typed, amountsTyped.amountEmptied({amount: 'games-time'})).unwritten).toBeUndefined();
  });

  test('should take away the limit an emptied time had met', () => {
    const typed = amountsTyped.reduce(first, amountsTyped.timeTyped({unit: 'minutes', typed: 999}));
    expect(amountsTyped.reduce(typed, amountsTyped.amountEmptied({amount: 'games-time'})).limitsMet.time)
      .toEqual({type: 'none'});
  });

  test('should fill again when the player goes to another address', () => {
    expect(amountsTyped.reduce(timeEmptied, amountsTyped.addressChanged({visit: 'visit-2', shown})).emptied).toEqual([]);
  });
});
