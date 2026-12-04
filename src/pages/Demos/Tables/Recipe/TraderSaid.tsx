import {FC, PropsWithChildren} from 'react';

export const TraderSaid: FC<PropsWithChildren> = ({children}) =>
  <p className="paragraph"><span className="muted-ink">The trader said:</span> <em className="italic">“{children}”</em></p>;
