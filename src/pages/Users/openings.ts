import {createSearchParams} from 'react-router';
import * as schema from 'schemawax';
import {matchOn, Maybe} from '@ryandur/sand';
import {Paths} from '@navigation';
import {User} from './profile';

export type Opened =
  | {readonly mode: 'adding'; readonly copying?: User}
  | {readonly mode: 'viewing'; readonly user: User}
  | {readonly mode: 'editing'; readonly user: User};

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
      view: (): Opened => ({mode: 'viewing', user}),
      edit: (): Opened => ({mode: 'editing', user})
    }).orElse({mode: 'adding', copying: user}))
    .orElse({mode: 'adding'}),
  at: (id, mode) => `${Paths.users}?${createSearchParams({'users-id': id, 'users-mode': mode})}`,
  copying: id => `${Paths.users}?${createSearchParams({'users-id': id})}`
};
