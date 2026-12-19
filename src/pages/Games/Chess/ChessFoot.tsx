import {FC} from 'react';
import {useChessGame} from './Context';
import {GameMenu} from './GameMenu';
import './ChessFoot.css';

export const ChessFoot: FC = () => {
  const {reading} = useChessGame();
  return <footer className="chess-foot">
    <p className="serif sub-title bold">{reading.said()}</p>
    <output className="off-screen">{reading.heard()}</output>
    <GameMenu/>
  </footer>;
};
