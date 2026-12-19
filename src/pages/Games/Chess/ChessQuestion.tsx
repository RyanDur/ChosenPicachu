import {ComponentProps, FC} from 'react';
import {Modal} from '@components/Modal';
import './ChessQuestion.css';

export const ChessQuestion: FC<Omit<ComponentProps<typeof Modal>, 'className'>> = question =>
  <Modal className="chess-question card rounded-corners lifted veiled ink" {...question}/>;
