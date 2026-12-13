export type Modifiers = {altKey: boolean; metaKey: boolean; ctrlKey: boolean};

const leftToTheBrowser = ({altKey, metaKey, ctrlKey}: Modifiers): boolean => altKey || metaKey || ctrlKey;

export const modifiers = {leftToTheBrowser};
