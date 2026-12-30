export type ModifierKeys = {altKey: boolean; metaKey: boolean; ctrlKey: boolean};

const leftToTheBrowser = ({altKey, metaKey, ctrlKey}: ModifierKeys): boolean => altKey || metaKey || ctrlKey;

export const modifierKeys = {leftToTheBrowser};
