import {partBook} from '@pages/Demos/part/partBook';
import {Tabs} from '@pages/Demos/tab';

describe('a tab’s book of parts', () => {
  test('should number a part written away from its group in the order the parts list shows it', () => {
    const book = partBook.of<'dough' | 'oven' | 'sauce'>({
      tab: Tabs.charts,
      parts: {
        dough: {name: 'Dough', group: 'Prepare'},
        oven: {name: 'Oven', group: 'Bake'},
        sauce: {name: 'Sauce', group: 'Prepare'}
      },
      entryOf: part => ({to: `/${part}/`, says: `About the ${part}`})
    });

    expect(book.index.map(({label, entries}) => [label, entries.map(({name}) => name)]))
      .toEqual([['Prepare', ['Dough', 'Sauce']], ['Bake', ['Oven']]]);
    expect([book.ordinalOf('dough'), book.ordinalOf('sauce'), book.ordinalOf('oven')]).toEqual([1, 2, 3]);
  });
});
