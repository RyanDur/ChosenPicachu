import {useEffect, useState} from 'react';

export const useOnceStill = <T>(value: T, pause: number): T => {
  const [still, setStill] = useState(value);
  useEffect(() => {
    const waiting = setTimeout(() => setStill(value), pause);
    return () => clearTimeout(waiting);
  }, [value, pause]);
  return still;
};
