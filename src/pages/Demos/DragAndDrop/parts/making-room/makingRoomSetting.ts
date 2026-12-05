const choices = ['drop', 'hover'] as const;

export type MakingRoom = typeof choices[number];

export const makingRoomSetting = {key: 'demos-makes-room', choices} as const;
