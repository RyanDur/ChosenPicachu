import {createContext} from 'react';

type DeskReporting = {
  readonly said: string;
  readonly reported: (words: string, onDesk: string) => void;
};

export const deskReporting = createContext<DeskReporting>({said: '', reported: () => undefined});
