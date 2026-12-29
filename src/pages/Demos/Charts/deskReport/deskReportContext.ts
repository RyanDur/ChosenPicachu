import {createContext} from 'react';

type SharedDeskReport = {
  readonly said: string;
  readonly reported: (words: string, onDesk: string) => void;
};

export const DeskReportContext = createContext<SharedDeskReport>({said: '', reported: () => undefined});
