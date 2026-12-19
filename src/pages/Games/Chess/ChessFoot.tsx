import {FC} from 'react';
import {game} from './model';
import {useChessGame} from './Context';
import {GameMenu} from './GameMenu';
import './ChessFoot.css';

export const ChessFoot: FC = () => {
  const {played} = useChessGame();
  return <footer className="chess-foot">
    <p className="serif sub-title bold">{game.toMove(played)}</p>
    <output className="off-screen">{game.heard(played)}</output>
    <GameMenu/>
  </footer>;
};
