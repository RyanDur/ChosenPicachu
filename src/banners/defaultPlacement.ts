export type Entrance = 'above' | 'below' | 'left' | 'right';
export type Stack = 'down' | 'up' | 'left' | 'right';

export type Placement = {
  readonly enter: Entrance;
  readonly stack: Stack;
};

export const defaultPlacement: Placement = {enter: 'above', stack: 'down'};
