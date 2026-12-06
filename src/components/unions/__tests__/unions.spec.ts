import {unions} from '@components/unions';

type Move = {type: 'up'; by: number} | {type: 'down'; by: number} | {type: 'rest'};

const climbed = (move: Move): number => unions.caseOf(move, 'type', {
  up: ({by}): number => by,
  down: ({by}): number => -by,
  rest: (): number => 0
});

const climbedOnlyUp = (move: Move): number =>
  unions.someCaseOf(move, 'type', {up: ({by}): number => by}).orElse(0);

describe('choosing a union’s case', () => {
  test('should answer with the case its tag names, given what that case carries', () => {
    expect(climbed({type: 'down', by: 2})).toBe(-2);
  });

  test('should answer with some case when one is written for its tag', () => {
    expect(climbedOnlyUp({type: 'up', by: 2})).toBe(2);
  });

  test('should answer with nothing when no case is written for its tag', () => {
    expect(climbedOnlyUp({type: 'rest'})).toBe(0);
  });
});
