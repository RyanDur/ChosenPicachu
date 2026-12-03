import {FC} from 'react';
import {ToSavedTab} from '@navigation/Tabs';
import {Paths} from '@navigation';
import {usePlaceLeftIn} from '@page';
import {practiceAddress} from '@pages/Practice';

export const Room: FC = () =>
  <ToSavedTab addressOf={tab => practiceAddress.of(practiceAddress.concernForSavedTab(tab))}
    placeLeft={usePlaceLeftIn(Paths.practice)}/>;
