import {FC} from 'react';
import {ToSavedTab} from '@page';
import {practiceAddress} from '@pages/Practice';

export const Room: FC = () =>
  <ToSavedTab addressOf={tab => practiceAddress.of(practiceAddress.concernForSavedTab(tab))}/>;
