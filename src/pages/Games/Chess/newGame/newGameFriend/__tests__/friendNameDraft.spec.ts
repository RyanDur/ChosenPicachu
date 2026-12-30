import {friendNameDraft} from '../friendNameDraft';

describe('a friend typed while the field writes the address', () => {
  const typedOver = [friendNameDraft.changedTo({name: 'iris'}), friendNameDraft.written({name: 'iris'}), friendNameDraft.changedTo({name: 'iris_'})]
    .reduce(friendNameDraft.reduce, friendNameDraft.initial('first'));

  test('should be kept when the address brings the name written from it', () => {
    expect(friendNameDraft.reduce(typedOver, friendNameDraft.addressChanged({visit: 'next', written: 'iris'})).unwritten).toBe('iris_');
  });

  test('should go when the address brings another name', () => {
    expect(friendNameDraft.reduce(typedOver, friendNameDraft.addressChanged({visit: 'back', written: ''})).unwritten).toBeUndefined();
  });
});
