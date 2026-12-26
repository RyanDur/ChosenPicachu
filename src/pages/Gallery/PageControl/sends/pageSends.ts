import {actions, reducers} from '@components/store';
import {unions} from '@components/unions';

type Control = 'page' | 'size' | 'go';
type Focus = Control | 'elsewhere';

type LastSend = {readonly type: 'unsent'} | {readonly type: 'sent'; readonly from: Focus; readonly arrived: boolean};

export type PageSends = {readonly focus: Focus; readonly last: LastSend};

export type PageSendsChange =
  | {readonly type: 'focused'; readonly control: Control}
  | {readonly type: 'left'}
  | {readonly type: 'sent'};

const initial: PageSends = {focus: 'elsewhere', last: {type: 'unsent'}};

const refocuses = ({last}: PageSends, control: Control): boolean =>
  unions.someCaseOf(last, {sent: ({from, arrived}): boolean => !arrived && from === control}).orElse(false);

const reduce = reducers.from<PageSends, PageSendsChange>({
  focused: ({last}, {control}): PageSends => ({
    focus: control,
    last: unions.someCaseOf(last, {sent: (sent): LastSend => ({...sent, arrived: true})}).orElse(last)
  }),
  left: (sends): PageSends => ({...sends, focus: 'elsewhere'}),
  sent: (sends): PageSends => ({...sends, last: {type: 'sent', from: sends.focus, arrived: false}})
});

const change = actions.creatorsOf<PageSendsChange>();

export const pageSends = {
  initial, reduce, refocuses, focused: change('focused'), left: change('left'), sent: change('sent')
};
