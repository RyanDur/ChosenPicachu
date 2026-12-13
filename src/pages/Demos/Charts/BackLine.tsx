import {FC} from 'react';
import {ResultNote} from '@pages/Demos/Exhibit';
import {useBackTold} from './useBackTold';

export const BackLine: FC = () => <ResultNote label="Back:">{useBackTold()}</ResultNote>;
