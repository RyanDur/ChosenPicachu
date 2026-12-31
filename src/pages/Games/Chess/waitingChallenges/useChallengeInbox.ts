import {useContext} from 'react';
import {ChallengeInboxContext} from './challengeInboxContext';
import {inboxWords} from './inboxWords';

export const useChallengeInbox = () => {
  const inbox = useContext(ChallengeInboxContext);
  return {...inbox, outcomeSaid: inbox.held.outcome.map(inboxWords.outcome).orElse('')};
};
