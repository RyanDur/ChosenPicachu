import {createContext} from 'react';
import {Maybe, nothing} from '@ryandur/sand';
import {DeskNews} from './deskReport';

type SharedDeskReport = {
  readonly news: Maybe<DeskNews>;
  readonly reported: (news: DeskNews, onDesk: string) => void;
};

export const DeskReportContext = createContext<SharedDeskReport>({news: nothing(), reported: () => undefined});
