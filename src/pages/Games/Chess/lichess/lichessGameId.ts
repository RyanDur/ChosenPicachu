const eightLettersAndDigits = /^[A-Za-z0-9]{8}$/;

export const lichessGameId = {
  isWrittenLikeOne: (id: string): boolean => eightLettersAndDigits.test(id)
};
