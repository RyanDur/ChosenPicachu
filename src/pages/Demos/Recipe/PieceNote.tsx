import {FC, PropsWithChildren} from 'react';
import {pieceNoteLook} from './pieceNoteLook';

export const PieceNote: FC<PropsWithChildren<{when: string}>> = ({when, children}) => <>
  <p className={pieceNoteLook}>{children}</p>
  <p className="when caption muted-ink">{when}</p>
</>;
