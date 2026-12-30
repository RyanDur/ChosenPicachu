import {FC} from 'react';
import {ResultNote} from '@pages/Demos/Exhibit';
import {useBackWords} from './useBackWords';

export const BackLine: FC = () => <ResultNote label="Back:">{useBackWords()}</ResultNote>;
