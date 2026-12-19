import {FC, PropsWithChildren} from 'react';

export const PlayedMove: FC<PropsWithChildren<{label: string}>> = ({label, children: notation}) =>
  <><span aria-hidden="true">{notation}</span><span className="off-screen">{label}</span></>;
