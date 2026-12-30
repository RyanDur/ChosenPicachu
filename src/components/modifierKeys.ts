export type ModifierKeys = {altKey: boolean; metaKey: boolean; ctrlKey: boolean};

const isBrowserShortcut = ({altKey, metaKey, ctrlKey}: ModifierKeys): boolean => altKey || metaKey || ctrlKey;

export const modifierKeys = {isBrowserShortcut};
