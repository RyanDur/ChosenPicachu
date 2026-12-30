import {FC} from 'react';
import {usePartsIndex} from '../usePartsIndex';
import {partsIndex} from '../partsIndex';

export const PartsCount: FC = () => {
  const groups = usePartsIndex();
  return <p className="parts-count paragraph field ink-underline unbroken">{partsIndex.counted(groups)}</p>;
};
