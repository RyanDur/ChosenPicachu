import {actions, reducers} from '@components/store';
import {unions} from '@components/unions';

type Control = 'page' | 'size' | 'go';
type Focus = Control | 'elsewhere';

type LastSend = {readonly type: 'unsent'} | {readonly type: 'sent'; readonly from: Focus; readonly onMove: number};

export type PageSends = {readonly focus: Focus; readonly last: LastSend};

export type PageSendsChange =
  | {readonly type: 'focused'; readonly control: Control}
  | {readonly type: 'left'}
  | {readonly type: 'sent'; readonly move: number};

const unsent: LastSend = {type: 'unsent'};

const initial: PageSends = {focus: 'elsewhere', last: unsent};

const refocuses = ({last}: PageSends, control: Control, move: number): boolean =>
  unions.someCaseOf(last, {sent: ({from, onMove}): boolean => from === control && move === onMove + 1}).orElse(false);

const pointedAt = (last: LastSend, from: Focus): LastSend =>
  unions.someCaseOf(last, {sent: (send): LastSend => ({...send, from})}).orElse(unsent);

const reduce = reducers.from<PageSends, PageSendsChange>({
  focused: ({last}, {control}): PageSends => ({focus: control, last: pointedAt(last, control)}),
  left: ({last}): PageSends => ({focus: 'elsewhere', last: pointedAt(last, 'elsewhere')}),
  sent: (sends, {move}): PageSends => ({...sends, last: {type: 'sent', from: sends.focus, onMove: move}})
});

const change = actions.creatorsOf<PageSendsChange>();

export const pageSends = {
  initial, reduce, refocuses, focused: change('focused'), left: change('left'), sent: change('sent')
};
