import {FC} from 'react';
import {not} from '@ryandur/sand';
import {useKeptGames} from './kept';
import {usePlayer} from './lichess';

const inYourBoards = 'Both players share this screen. The game is kept in your boards.';

const anonymously = 'Both players share this screen. The game is kept as an anonymous board. ' +
  'Sign in first to keep it as yours.';

export const KeptWhere: FC = () => {
  const {blocked} = useKeptGames();
  const {whenSignedIn, whenSigningIn, whenSignedOut} = usePlayer();
  return not(blocked) && <span className="paragraph muted-ink">
    {whenSignedIn(() => inYourBoards)}
    {whenSigningIn(() => anonymously)}
    {whenSignedOut(() => anonymously)}
  </span>;
};
