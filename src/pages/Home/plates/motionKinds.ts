export const motionKinds = ['turning', 'rippling'] as const;
export type MotionKind = typeof motionKinds[number];
