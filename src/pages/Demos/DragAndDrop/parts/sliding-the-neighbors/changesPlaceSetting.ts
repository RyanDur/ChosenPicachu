const choices = ['jumps', 'slides'] as const;

export type ChangesPlace = typeof choices[number];

export const changesPlaceSetting = {key: 'demos-changes-place', choices} as const;
