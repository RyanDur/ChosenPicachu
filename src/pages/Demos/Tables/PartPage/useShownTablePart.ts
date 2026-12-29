import {TablePart, tableParts} from '../partPages';
import {useShownPart} from '../useShownPart';

export const useShownTablePart = (): TablePart => useShownPart().orElse(tableParts.inOrder[0]);
