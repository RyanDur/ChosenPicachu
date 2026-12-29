import {useContext} from 'react';
import {ChessGameContext} from './chessGameContext';

export const useChessGame = () => useContext(ChessGameContext);
