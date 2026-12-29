import {useContext} from 'react';
import {SettingsExitContext} from './settingsExitContext';

export const useSettingsExit = (): boolean => useContext(SettingsExitContext);
