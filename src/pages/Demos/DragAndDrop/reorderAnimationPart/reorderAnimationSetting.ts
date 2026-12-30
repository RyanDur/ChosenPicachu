const choices = ['jumps', 'slides'] as const;

export type ReorderAnimation = typeof choices[number];

export const reorderAnimationSetting = {key: 'demos-changes-place', choices} as const;
