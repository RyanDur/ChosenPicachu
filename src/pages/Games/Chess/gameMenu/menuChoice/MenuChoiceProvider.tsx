import {FC, PropsWithChildren, useMemo, useReducer} from 'react';
import {menuChoices} from './menuChoices';
import {MenuChoiceContext} from './menuChoiceContext';

export const MenuChoiceProvider: FC<PropsWithChildren> = ({children}) => {
  const [choice, dispatch] = useReducer(menuChoices.reduce, menuChoices.initial);
  const heldMenuChoice = useMemo(() => ({choice, dispatch}), [choice]);
  return <MenuChoiceContext.Provider value={heldMenuChoice}>{children}</MenuChoiceContext.Provider>;
};
