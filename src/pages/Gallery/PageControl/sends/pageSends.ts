import {actions, reducers} from '@components/store';
import {unions} from '@components/unions';

type Control = 'page' | 'size' | 'go';
type Focus = Control | 'elsewhere';

type LastSend = {readonly type: 'unsent'} | {readonly type: 'sent'; readonly from: Focus};

export type PageSends = {readonly focus: Focus; readonly last: LastSend};

export type PageSendsChange =
  | {readonly type: 'focused'; readonly control: Control}
  | {readonly type: 'left'}
  | {readonly type: 'sent'};

const unsent: LastSend = {type: 'unsent'};

const initial: PageSends = {focus: 'elsewhere', last: unsent};

const refocuses = ({last}: PageSends, control: Control): boolean =>
  unions.someCaseOf(last, {sent: ({from}): boolean => from === control}).orElse(false);

const reduce = reducers.from<PageSends, PageSendsChange>({
  focused: (_, {control}): PageSends => ({focus: control, last: unsent}),
  left: (): PageSends => ({focus: 'elsewhere', last: unsent}),
  sent: (sends): PageSends => ({...sends, last: {type: 'sent', from: sends.focus}})
});

const change = actions.creatorsOf<PageSendsChange>();

export const pageSends = {
  initial, reduce, refocuses, focused: change('focused'), left: change('left'), sent: change('sent')
};
