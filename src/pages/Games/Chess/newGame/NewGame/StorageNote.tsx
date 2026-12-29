import {FC} from 'react';
import {not} from '@ryandur/sand';
import {usePlayer} from '@components/lichess';
import {useKeptGames} from '../../keptGames';

const inYourBoards = 'Both players share this screen. The game is kept in your boards.';

const anonymously = 'Both players share this screen. The game is kept as an anonymous board. ' +
  'Sign in first to keep it as yours.';

export const StorageNote: FC = () => {
  const {blocked} = useKeptGames();
  const {whenSignedIn, whenSigningIn, whenSignedOut} = usePlayer();
  return not(blocked) && <>
    {whenSignedIn(() => inYourBoards)}
    {whenSigningIn(() => anonymously)}
    {whenSignedOut(() => anonymously)}
  </>;
};
