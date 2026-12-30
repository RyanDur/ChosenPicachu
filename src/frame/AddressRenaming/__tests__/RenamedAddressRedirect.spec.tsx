import {FC, useEffect} from 'react';
import {render, waitFor} from '@testing-library/react';
import * as schema from 'schemawax';
import {appAddress} from '@__test_support/appAddress';
import {TestApp} from '@__test_support/TestApp';
import {useHydration} from '@components';
import {RenamedNamesContext, useDecodedSearchParams} from '@navigation/searchParams';
import {HydratedReset} from '../__test_support/HydratedReset';
import {RenamedAddressRedirect} from '../RenamedAddressRedirect';

const DrawnMuseumRecorder: FC<{drew: (museum: string) => void}> = ({drew}) => {
  const {'gallery-tab': museum} = useDecodedSearchParams({'gallery-tab': schema.string}, {'gallery-tab': 'aic'});
  const hydrated = useHydration();
  useEffect(() => {
    if (hydrated) drew(museum);
  });
  return null;
};

describe('an address saved with an old name', () => {
  it('is read with the new name from the first draw after hydration, so the default is never drawn over it', async () => {
    const drawn = new Set<string>();
    render(<TestApp at="/?tab=harvard"><RenamedNamesContext.Provider value={new Map([['tab', 'gallery-tab']])}>
      <RenamedAddressRedirect/>
      <DrawnMuseumRecorder drew={museum => void drawn.add(museum)}/>
    </RenamedNamesContext.Provider></TestApp>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?gallery-tab=harvard$/));
    expect(drawn).toEqual(new Set(['harvard']));
  });

  it('drops a choice by its new name, even before the address is renamed', async () => {
    render(<TestApp at="/?buckets=5"><RenamedNamesContext.Provider value={new Map([['buckets', 'demos-buckets']])}>
      <RenamedAddressRedirect/>
      <HydratedReset/>
    </RenamedNamesContext.Provider></TestApp>);

    await waitFor(() => expect(appAddress.search()).toBeEmptyDOMElement());
  });
});
