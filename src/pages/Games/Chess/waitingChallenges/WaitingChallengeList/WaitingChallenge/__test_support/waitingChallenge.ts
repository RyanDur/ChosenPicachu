import {roleText} from '@__test_support/roleText';
import {waitingChallengeList} from '../../__test_support/waitingChallengeList';

export const waitingChallenge = {
  says: async (words: string): Promise<HTMLElement> =>
    roleText.find(await waitingChallengeList.card(), 'paragraph', words)
};
