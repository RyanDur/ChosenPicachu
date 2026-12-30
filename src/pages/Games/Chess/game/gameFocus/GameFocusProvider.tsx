import {FC, PropsWithChildren, useReducer} from 'react';
import {useFocusPlace} from '../../keyboardFocus';
import {boardFocus} from './boardFocus';
import {GameFocusContext} from './gameFocusContext';
import {movesFocus} from './movesFocus';

export const GameFocusProvider: FC<PropsWithChildren> = ({children}) => {
  const [movesFocused, dispatchMovesFocus] = useReducer(movesFocus.reduce, movesFocus.initial);
  const [boardFocused, dispatchBoardFocus] = useReducer(boardFocus.reduce, boardFocus.initial);
  const region = useFocusPlace({preventScroll: true});
  const chatHeading = useFocusPlace({preventScroll: true});
  return <GameFocusContext.Provider value={{
    focusInMoves: {
      on: at => movesFocus.on(movesFocused, at),
      sends: at => dispatchMovesFocus(movesFocus.sent({at})),
      cameIn: () => dispatchMovesFocus(movesFocus.cameIn())
    },
    focusOnBoard: {
      on: square => boardFocus.on(boardFocused, square),
      stepped: (from, to) => dispatchBoardFocus(boardFocus.stepped({from, to})),
      sends: square => dispatchBoardFocus(boardFocus.sent({square})),
      cameIn: () => dispatchBoardFocus(boardFocus.cameIn())
    },
    region,
    chatHeading
  }}>{children}</GameFocusContext.Provider>;
};
