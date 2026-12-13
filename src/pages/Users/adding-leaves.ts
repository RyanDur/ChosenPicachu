import {renamedChoices} from './renamed-choices';

export const addingLeaves: readonly string[] = [...renamedChoices.values(), ...renamedChoices.keys()];
