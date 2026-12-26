import {TablePart, tableParts} from './part-pages';
import {useShownPart} from './useShownPart';

export const useShownTablePart = (): TablePart => useShownPart().orElse(tableParts.inOrder[0]);
