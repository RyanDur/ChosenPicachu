import {Maybe, maybe} from '@ryandur/sand';
import {actions, reducers} from '@components/store';
import {unions} from '@components/unions';

export type Control = 'page' | 'size' | 'go';
export type Focus = Control | 'elsewhere';

type Sent = {
  readonly type: 'sent';
  readonly form: string;
  readonly count: number;
  readonly page: number;
  readonly size: number;
  readonly from: Focus;
};

export type PageSend = {readonly type: 'unsent'} | Sent;

export type PageSendChange = {
  readonly type: 'sent';
  readonly form: string;
  readonly page: number;
  readonly size: number;
  readonly from: Focus;
};

const initial: PageSend = {type: 'unsent'};

const sentFrom = (last: PageSend, form: string): Maybe<Sent> =>
  unions.someCaseOf(last, {sent: (sent): Sent => sent})
    .mBind(sent => maybe(sent, ({form: sentFromForm}) => sentFromForm === form));

const reduce = reducers.from<PageSend, PageSendChange>({
  sent: (last, {form, page, size, from}): PageSend => ({
    type: 'sent', form, page, size, from,
    count: sentFrom(last, form).map(({count}) => count + 1).orElse(1)
  })
});

const change = actions.creatorsOf<PageSendChange>();

export const pageSends = {initial, reduce, sent: change('sent'), sentFrom};
