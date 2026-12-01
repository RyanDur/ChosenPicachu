import {FC} from 'react';
import {screen} from '@testing-library/react';
import {useHydrated} from '@components';
import {useSearchParamsOnceHydrated} from '@navigation/search-params';

export const ShownSearch: FC = () => {
  const shown = useSearchParamsOnceHydrated();
  return useHydrated() && <output aria-label="shown search">{shown.toString()}</output>;
};

export const shownSearch = {
  onceHydrated: (): Promise<HTMLElement> => screen.findByRole('status', {name: 'shown search'})
};
