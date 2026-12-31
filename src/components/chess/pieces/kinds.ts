export const kinds = ['king', 'queen', 'rook', 'bishop', 'knight', 'pawn'] as const;

export type Kind = typeof kinds[number];
