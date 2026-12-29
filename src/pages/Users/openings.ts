import {createSearchParams} from 'react-router';
import * as schema from 'schemawax';
import {matchOn, Maybe} from '@ryandur/sand';
import {Paths} from '@navigation';
import {User} from '@components/roster';

export type Opened =
  | {readonly type: 'adding'; readonly copying?: User}
  | {readonly type: 'viewing'; readonly user: User}
  | {readonly type: 'editing'; readonly user: User};

const modes = ['view', 'edit'] as const;

export type Mode = typeof modes[number];

type Openings = {
  modeInAddress: schema.Decoder<Mode>;
  of: (chosen: Maybe<User>, mode?: Mode) => Opened;
  at: (id: string, mode: Mode) => string;
  copying: (id: string) => string;
};

const matchMode = matchOn([...modes]);

export const openings: Openings = {
  modeInAddress: schema.literalUnion(...modes),
  of: (chosen, mode) => chosen
    .map((user): Opened => matchMode(mode, {
      view: (): Opened => ({type: 'viewing', user}),
      edit: (): Opened => ({type: 'editing', user})
    }).orElse({type: 'adding', copying: user}))
    .orElse({type: 'adding'}),
  at: (id, mode) => `${Paths.users}?${createSearchParams({'users-id': id, 'users-mode': mode})}`,
  copying: id => `${Paths.users}?${createSearchParams({'users-id': id})}`
};
