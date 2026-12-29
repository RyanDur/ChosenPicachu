const untilLeaving = (asks: (leaving: AbortSignal) => void): () => void => {
  const leaving = new AbortController();
  asks(leaving.signal);
  return () => leaving.abort();
};

export const stoppableRequest = {untilLeaving};
