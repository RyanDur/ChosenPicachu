const choices = ['hover', 'drop'] as const;

export type ReorderTiming = typeof choices[number];

export const reorderTimingSetting = {key: 'demos-makes-room', choices} as const;
