import {unions} from '@components/unions';
import {Side} from '@components/chess';
import {GameKind} from '../gameKind';

const looks: Readonly<Record<Side, string>> = {white: 'white-at-the-bottom', black: 'black-at-the-bottom'};

const withAtTheBottom = (side: Side): string => looks[side];

const of = (kind: GameKind): string => unions.caseOf(kind, {
  local: (): string => '',
  online: ({side}): string => withAtTheBottom(side)
});

export const turnedBoard = {withAtTheBottom, of};
