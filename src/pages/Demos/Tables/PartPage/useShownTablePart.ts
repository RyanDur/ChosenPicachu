import {TablePart, tableParts, tablesBook, useShownPart} from '../partPages';

const [firstPart] = [...tableParts.all].sort((one, other) => tablesBook.ordinalOf(one) - tablesBook.ordinalOf(other));

export const useShownTablePart = (): TablePart => useShownPart().orElse(firstPart);
