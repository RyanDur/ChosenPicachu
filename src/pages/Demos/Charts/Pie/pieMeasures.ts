const size = 120;
const radius = 56;
const depth = 9;
const partingGap = 4;

const halfDisc = `M 0 0 L 0 ${-radius} A ${radius} ${radius} 0 0 1 0 ${radius} Z`;

const dressings = ['wall', 'face'] as const;
export type Dressing = typeof dressings[number];

const lowering: Readonly<Record<Dressing, number>> = {wall: depth, face: 0};

export const pieMeasures = {size, radius, depth, partingGap, halfDisc, dressings, lowering};
