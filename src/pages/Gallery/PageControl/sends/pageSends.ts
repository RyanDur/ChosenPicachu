import {Maybe, maybe} from '@ryandur/sand';
import {actions, reducers} from '@components/store';
import {unions} from '@components/unions';

type Control = 'page' | 'size' | 'go';
type Focus = Control | 'elsewhere';

type Sent = {
  readonly type: 'sent';
  readonly form: string;
  readonly count: number;
  readonly page: number;
  readonly size: number;
  readonly from: Focus;
};

type LastSend = {readonly type: 'unsent'} | Sent;

export type PageSends = {readonly focus: Focus; readonly last: LastSend};

export type PageSendsChange =
  | {readonly type: 'focused'; readonly control: Control}
  | {readonly type: 'left'}
  | {readonly type: 'sent'; readonly form: string; readonly page: number; readonly size: number};

const initial: PageSends = {focus: 'elsewhere', last: {type: 'unsent'}};

const sentFrom = ({last}: PageSends, form: string): Maybe<Sent> =>
  unions.someCaseOf(last, {sent: (sent): Sent => sent})
    .mBind(sent => maybe(sent, ({form: sentFromForm}) => sentFromForm === form));

const reduce = reducers.from<PageSends, PageSendsChange>({
  focused: (sends, {control}): PageSends => ({...sends, focus: control}),
  left: (sends): PageSends => ({...sends, focus: 'elsewhere'}),
  sent: (sends, {form, page, size}): PageSends => ({
    ...sends,
    last: {
      type: 'sent', form, page, size, from: sends.focus,
      count: sentFrom(sends, form).map(({count}) => count + 1).orElse(1)
    }
  })
});

const change = actions.creatorsOf<PageSendsChange>();

export const pageSends = {
  initial, reduce, sentFrom, focused: change('focused'), left: change('left'), sent: change('sent')
};
