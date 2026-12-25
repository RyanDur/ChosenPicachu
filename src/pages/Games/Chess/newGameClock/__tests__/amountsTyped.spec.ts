import {amountsTyped} from '../amountsTyped';

const first = amountsTyped.initial('visit-1');
const timeEmptied = amountsTyped.reduce(first, amountsTyped.amountEmptied({amount: 'games-time'}));

describe('an amount the player empties', () => {
  test('should stay empty while the player types', () => {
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
});
