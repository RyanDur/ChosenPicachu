export type ModifierKeys = {altKey: boolean; metaKey: boolean; ctrlKey: boolean};

const leftToBrowser = ({altKey, metaKey, ctrlKey}: ModifierKeys): boolean => altKey || metaKey || ctrlKey;

export const modifierKeys = {leftToBrowser};
