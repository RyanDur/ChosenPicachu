// Lichess's id for a player is their name in small letters
const of = (name: string): string => name.toLowerCase();

const areSame = (name: string, other: string): boolean => of(name) === of(other);

export const lichessIds = {of, areSame};
