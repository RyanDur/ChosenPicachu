import {TablePart, tableParts, useShownPart} from '../partPages';

export const useShownTablePart = (): TablePart => useShownPart().orElse(tableParts.inOrder[0]);
