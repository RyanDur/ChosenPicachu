import {FC} from 'react';
import * as schema from 'schemawax';
import {screen} from '@testing-library/react';
import {useHydrated} from '@components';
import {useDecodedSearchParams} from '@navigation/search-params';

export const ShownWorld: FC = () => {
  const {world} = useDecodedSearchParams({world: schema.string});
  return useHydrated() && <output aria-label="shown world">{world}</output>;
};

export const shownWorld = {
  onceHydrated: (): Promise<HTMLElement> => screen.findByRole('status', {name: 'shown world'})
};
