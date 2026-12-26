import {ActionDispatch, createContext} from 'react';
import {MenuChoice, MenuChoiceChange, menuChoices} from './menuChoices';

type TheMenuChoice = {
  readonly choice: MenuChoice;
  readonly dispatch: ActionDispatch<[MenuChoiceChange]>;
};

export const TheMenuChoice = createContext<TheMenuChoice>({choice: menuChoices.initial, dispatch: () => undefined});
