import {FC, PropsWithChildren, useReducer} from 'react';
import {NavigationType, useLocation, useNavigationType} from 'react-router';
import {moves} from './moves';
import {TheMoves} from './theMoves';

export const MovesContext: FC<PropsWithChildren> = ({children}) => {
  const {key} = useLocation();
  const moved = useNavigationType() !== NavigationType.Replace;
  const [seen, dispatch] = useReducer(moves.reduce, key, moves.atFirst);
  if (key !== seen.locationKey) dispatch(moves.visited({locationKey: key, moved}));
  return <TheMoves.Provider value={seen.count}>{children}</TheMoves.Provider>;
};
