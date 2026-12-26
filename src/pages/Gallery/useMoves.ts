import {useState} from 'react';
import {NavigationType, useLocation, useNavigationType} from 'react-router';

type Moves = {readonly locationKey: string; readonly moves: number};

export const useMoves = (): number => {
  const {key} = useLocation();
  const moved = useNavigationType() !== NavigationType.Replace;
  const [seen, setSeen] = useState<Moves>({locationKey: key, moves: 0});
  const now = key === seen.locationKey ? seen : {locationKey: key, moves: moved ? seen.moves + 1 : seen.moves};
  if (now !== seen) setSeen(now);
  return now.moves;
};
