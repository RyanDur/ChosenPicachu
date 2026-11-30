import {FC} from 'react';
import {chartKinds} from './chart-kinds';
import {useDesk} from './useDesk';

export const DeskVerdict: FC = () => {
  const {seats} = useDesk();
  const counted = seats.length === 1 ? '1 chart' : `${seats.length} charts`;
  return <p className="paragraph bold">
    {`${counted} on the desk: ${seats.map(({kind}) => chartKinds.names[kind]).join(', ')}.`}
  </p>;
};
