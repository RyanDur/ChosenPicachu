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

  test('should leave the other amount as it was', () => {
    expect(amountsTyped.reduce(timeEmptied, amountsTyped.addedTyped({typed: 3})).emptied).toEqual(['games-time']);
  });

  test('should stay empty when its own write replaces the address', () => {
    const addedEmptied = amountsTyped.reduce(amountsTyped.reduce(first, amountsTyped.addedTyped({typed: 0})),
      amountsTyped.amountEmptied({amount: 'games-added'}));
    const written = {...shown, 'games-added': 0};
    expect(amountsTyped.reduce(addedEmptied, amountsTyped.addressChanged({visit: 'visit-2', shown: written})).emptied)
      .toEqual(['games-added']);
  });

  test('should fill again when the player goes to another address', () => {
    expect(amountsTyped.reduce(timeEmptied, amountsTyped.addressChanged({visit: 'visit-2', shown})).emptied).toEqual([]);
  });
});
