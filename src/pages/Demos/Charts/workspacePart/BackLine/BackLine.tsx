import {FC} from 'react';
import {ResultNote} from '@pages/Demos/Exhibit';
import {useBackCount} from './useBackCount';

export const BackLine: FC = () => <ResultNote label="Back:">{useBackCount()}</ResultNote>;
