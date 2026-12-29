const choices = ['stays', 'fades'] as const;

export type DragSourceFading = typeof choices[number];

export const dragSourceSetting = {key: 'demos-left-behind', choices} as const;
