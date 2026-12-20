import {FC} from 'react';
import {CarriedLink} from '@navigation/carried-link';
import {chessPlaces} from './chessPlaces';
import {newGameGoLook} from './newGameGoLook';

export const StartHere: FC = () =>
  <CarriedLink className={newGameGoLook} to={chessPlaces.toGame(chessPlaces.newGame)}
    leaving={chessPlaces.leftBeforeTheFirstMove}>Start a game</CarriedLink>;
