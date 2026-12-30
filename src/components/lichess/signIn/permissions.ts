export type Permission = 'board:play' | 'follow:read' | 'follow:write';

const asked: readonly Permission[] = ['board:play', 'follow:read', 'follow:write'];

const originallyGiven: readonly Permission[] = ['board:play'];

export const permissions = {
  asked,
  originallyGiven,
  inWords: (wanted: readonly Permission[]): string => wanted.join(' '),
  include: (given: readonly string[], wanted: Permission): boolean => given.some(permission => permission === wanted)
};
