const choices = ['stays', 'fades'] as const;

export type DragSourceLook = typeof choices[number];

export const dragSourceSetting = {key: 'demos-left-behind', choices} as const;
