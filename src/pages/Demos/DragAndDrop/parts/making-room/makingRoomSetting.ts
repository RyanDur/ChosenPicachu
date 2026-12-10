const choices = ['hover', 'drop'] as const;

export type MakingRoom = typeof choices[number];

export const makingRoomSetting = {key: 'demos-makes-room', choices} as const;
