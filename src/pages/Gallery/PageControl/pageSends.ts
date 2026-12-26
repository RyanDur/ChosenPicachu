import {Maybe, maybe, not, nothing} from '@ryandur/sand';
import {actions, reducers} from '@components/store';
import {unions} from '@components/unions';

type Control = 'page' | 'size' | 'go';
type Focus = Control | 'elsewhere';

type Sent = {readonly type: 'sent'; readonly form: string; readonly unchanged: number; readonly from: Focus};
type LastSend = {readonly type: 'unsent'} | Sent;

export type PageSends = {readonly focus: Focus; readonly last: LastSend};

export type PageSendsChange =
  | {readonly type: 'focused'; readonly control: Control}
  | {readonly type: 'left'}
  | {readonly type: 'sent'; readonly form: string; readonly changesTheAddress: boolean};

const initial: PageSends = {focus: 'elsewhere', last: {type: 'unsent'}};

const sendsFrom = (last: LastSend, form: string): Maybe<Sent> =>
  unions.someCaseOf(last, {sent: (sent): Sent => sent})
    .mBind(sent => maybe(sent, ({form: sentFrom}) => sentFrom === form));

const reduce = reducers.from<PageSends, PageSendsChange>({
  focused: (sends, {control}): PageSends => ({...sends, focus: control}),
  left: (sends): PageSends => ({...sends, focus: 'elsewhere'}),
  sent: (sends, {form, changesTheAddress}): PageSends => {
    const unchanged = sendsFrom(sends.last, form).map(sent => sent.unchanged).orElse(0);
    return {...sends, last: {type: 'sent', form, from: sends.focus, unchanged: changesTheAddress ? unchanged : unchanged + 1}};
  }
});

const change = actions.creatorsOf<PageSendsChange>();

const numberIn = (entry: Maybe<FormDataEntryValue>): Maybe<number> =>
  entry.mBind(typed => typeof typed === 'string' ? maybe(typed, text => text.trim() !== '') : nothing())
    .map(Number).mBind(number => maybe(number, read => not(Number.isNaN(read))));

export const pageSends = {initial, reduce, focused: change('focused'), left: change('left'), sent: change('sent'), sendsFrom, numberIn};
