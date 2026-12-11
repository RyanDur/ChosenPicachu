const choices = ['stays', 'fades'] as const;

export type LeftBehind = typeof choices[number];

export const leftBehindSetting = {key: 'demos-left-behind', choices} as const;
