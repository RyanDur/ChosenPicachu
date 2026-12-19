import {FC, HTMLAttributes} from 'react';
import {classes} from '@components';
import {Piece, pieces, Side} from './model';
import './ChessPiece.css';

type Props = Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & {piece: Piece};

const sideLook: Readonly<Record<Side, string>> = {white: 'white-piece', black: 'black-piece'};

export const ChessPiece: FC<Props> = ({piece: {side, kind}, className = '', ...span}) =>
  <span {...span} className={classes.of('chess-piece chess-type', sideLook[side], className)} aria-hidden="true">
    {pieces.glyphOf(kind)}
  </span>;
