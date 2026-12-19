import {ButtonHTMLAttributes, FC} from 'react';
import './PlayedMove.css';

export const PlayedMove: FC<ButtonHTMLAttributes<HTMLButtonElement>> = props =>
  <button type="button" className="played-move borderless unfilled rounded-corners focus-ringed" {...props}/>;
