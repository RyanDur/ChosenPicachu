import {FC} from 'react';
import {ToSavedTab} from '@navigation/Tabs';
import {RenamingAsWritten} from '@navigation/renamed-choices';
import {renamedNames} from '@navigation/search-params';
import {demoTab} from '../demo-tab';
import {renamedChoices} from '../renamed-choices';

export const Room: FC = () => <renamedNames.OldToNew.Provider value={renamedChoices}>
  <RenamingAsWritten/>
  <ToSavedTab addressOf={tab => demoTab.address(demoTab.topicOf(tab))}/>
</renamedNames.OldToNew.Provider>;
