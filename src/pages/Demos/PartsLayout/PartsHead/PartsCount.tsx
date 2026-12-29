import {FC} from 'react';
import {useListedParts} from '../useListedParts';
import {partsListed} from '../partsListed';

export const PartsCount: FC = () => {
  const groups = useListedParts();
  return <p className="parts-count paragraph field ink-underline unbroken">{partsListed.counted(groups)}</p>;
};
