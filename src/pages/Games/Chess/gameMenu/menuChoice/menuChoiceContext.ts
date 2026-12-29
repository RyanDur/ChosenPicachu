import {ActionDispatch, createContext} from 'react';
import {MenuChoice, MenuChoiceChange, menuChoices} from './menuChoices';

type HeldMenuChoice = {
  readonly choice: MenuChoice;
  readonly dispatch: ActionDispatch<[MenuChoiceChange]>;
};

export const MenuChoiceContext = createContext<HeldMenuChoice>({
  choice: menuChoices.initial, dispatch: () => undefined
});
