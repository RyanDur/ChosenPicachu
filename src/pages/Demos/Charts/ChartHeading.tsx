import {FC, PropsWithChildren} from 'react';
import {useExhibitRank} from '../Exhibit';

export const ChartHeading: FC<PropsWithChildren<{id: string}>> = ({id, children}) =>
  useExhibitRank() === 3
    ? <h4 id={id} className="off-screen">{children}</h4>
    : <h3 id={id} className="off-screen">{children}</h3>;
