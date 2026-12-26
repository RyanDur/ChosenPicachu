import {FC, PropsWithChildren, useMemo, useReducer} from 'react';
import {menuChoices} from './menuChoices';
import {TheMenuChoice} from './theMenuChoice';

export const MenuChoiceContext: FC<PropsWithChildren> = ({children}) => {
  const [choice, dispatch] = useReducer(menuChoices.reduce, menuChoices.initial);
  const theMenuChoice = useMemo(() => ({choice, dispatch}), [choice]);
  return <TheMenuChoice.Provider value={theMenuChoice}>{children}</TheMenuChoice.Provider>;
};
