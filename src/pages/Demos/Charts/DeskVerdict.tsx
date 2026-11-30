import {FC} from 'react';
import {chartKinds} from './chart-kinds';
import {useDesk} from './useDesk';

export const DeskVerdict: FC = () => {
  const {seats} = useDesk();
  const counted = seats.length === 1 ? '1 chart' : `${seats.length} charts`;
  const named = seats.map(({kind}) => chartKinds.names[kind]).join(', ');
  return <>
    <dt className="desk-term bold">{`${counted} on the desk:`}</dt> <dd className="desk-says">{`${named}.`}</dd>
  </>;
};
