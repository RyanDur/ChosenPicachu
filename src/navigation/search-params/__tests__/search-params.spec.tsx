import {TestApp} from '@__test_support/TestApp';
import {FC, useEffect} from 'react';
import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {appAddress} from '@__test_support/address';
import * as schema from 'schemawax';
import {renamedNames, useDecodedSearchParams} from '@navigation/search-params';
import {numberParam} from '../numberParam';
import {CarriedLink} from '@navigation/carried-link';
import {RenamingAsWritten} from '@navigation/renaming';
import {StartedAgainOnceHydrated} from '@navigation/search-params/__test_support/StartedAgainOnceHydrated';
import {decodedParams} from '@navigation/search-params/__test_support/decodedParams';
import {useHydrated} from '@components';

const Probe: FC = () => {
  const {page, tab} = useDecodedSearchParams({page: numberParam, tab: schema.string}, {page: 1, tab: 'aic'});
  return <output aria-label="decoded">{JSON.stringify({page, tab})}</output>;
};

const probeAt = (search: string) =>
  render(<TestApp at={`/${search}`}><Probe/></TestApp>);

describe('search params are decoded, never trusted', () => {
  it('delivers params that match their decoders, as their real types', () => {
    probeAt('?page=3&tab=harvard');
    expect(decodedParams.read()).toEqual({page: 3, tab: 'harvard'});
  });

  it('falls back to the default when a param is absent', () => {
    probeAt('');
    expect(decodedParams.read()).toEqual({page: 1, tab: 'aic'});
  });

  it('keeps a param whose empty value its decoder accepts', () => {
    probeAt('?tab=');
    expect(decodedParams.read()).toEqual({page: 1, tab: ''});
  });

  it('a param that fails its decoder falls back alone — the rest survive', () => {
    probeAt('?page=banana&tab=harvard');
    expect(decodedParams.read()).toEqual({page: 1, tab: 'harvard'});
  });

  it('should read the first value of a param the address repeats', () => {
    probeAt('?tab=harvard&page=3&tab=met');
    expect(decodedParams.read()).toEqual({page: 3, tab: 'harvard'});
  });
});

const HarvardWithoutThePage: FC = () => {
  const {keep} = useDecodedSearchParams({page: numberParam, tab: schema.string});
  return <button type="button" onClick={() => keep({tab: 'harvard'}, {without: ['page']})}>Harvard</button>;
};

describe('search params change in one step', () => {
  it('sets one param and drops another in a single move, so one Back returns to the address before it', async () => {
    render(<TestApp cameFrom="/" at="/?page=3&tab=aic"><HarvardWithoutThePage/></TestApp>);

    await userEvent.click(screen.getByRole('button', {name: 'Harvard'}));
    expect(appAddress.search()).toHaveTextContent(/^\?tab=harvard$/);

    await appAddress.back();
    expect(appAddress.search()).toHaveTextContent(/^\?page=3&tab=aic$/);
  });
});

const MuseumsDrawnOnceHydrated: FC<{drew: (museum: string) => void}> = ({drew}) => {
  const {'gallery-tab': museum} = useDecodedSearchParams({'gallery-tab': schema.string}, {'gallery-tab': 'aic'});
  const hydrated = useHydrated();
  useEffect(() => {
    if (hydrated) drew(museum);
  });
  return null;
};

describe('an address saved with an old name', () => {
  it('is read with the new name from the first draw after hydration, so the default is never drawn over it', async () => {
    const drawn = new Set<string>();
    render(<TestApp at="/?tab=harvard"><renamedNames.OldToNew.Provider value={new Map([['tab', 'gallery-tab']])}>
      <RenamingAsWritten/>
      <MuseumsDrawnOnceHydrated drew={museum => void drawn.add(museum)}/>
    </renamedNames.OldToNew.Provider></TestApp>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?gallery-tab=harvard$/));
    expect(drawn).toEqual(new Set(['harvard']));
  });

  it('drops a choice by its new name, even before the address is renamed', async () => {
    render(<TestApp at="/?buckets=5"><renamedNames.OldToNew.Provider value={new Map([['buckets', 'demos-buckets']])}>
      <RenamingAsWritten/>
      <StartedAgainOnceHydrated/>
    </renamedNames.OldToNew.Provider></TestApp>);

    await waitFor(() => expect(appAddress.search()).toBeEmptyDOMElement());
  });
});

const ThePageDropped: FC = () => {
  const {without} = useDecodedSearchParams({page: numberParam});
  return <button type="button" onClick={() => without(['page'])}>Drop the page</button>;
};

const HarvardChosen: FC = () => {
  const {keep} = useDecodedSearchParams({tab: schema.string});
  return <button type="button" onClick={() => keep({tab: 'harvard'})}>Harvard</button>;
};

describe('search params keep every pair they are not asked to change', () => {
  it('keeps each value of a repeated param when another param is dropped', async () => {
    render(<TestApp at="/?a=1&a=2&page=3"><ThePageDropped/></TestApp>);

    await userEvent.click(screen.getByRole('button', {name: 'Drop the page'}));
    expect(appAddress.search()).toHaveTextContent(/^\?a=1&a=2$/);
  });

  it('keeps a param with an empty value when another param is dropped', async () => {
    render(<TestApp at="/?search=&page=3"><ThePageDropped/></TestApp>);

    await userEvent.click(screen.getByRole('button', {name: 'Drop the page'}));
    expect(appAddress.search()).toHaveTextContent(/^\?search=$/);
  });

  it('keeps each value of a repeated param when another param is set', async () => {
    render(<TestApp at="/?a=1&a=2&tab=aic"><HarvardChosen/></TestApp>);

    await userEvent.click(screen.getByRole('button', {name: 'Harvard'}));
    expect(appAddress.search()).toHaveTextContent(/^\?a=1&a=2&tab=harvard$/);
  });

  it('sets a param the address already has in its own place', async () => {
    render(<TestApp at="/?tab=aic&page=3"><HarvardChosen/></TestApp>);

    await userEvent.click(screen.getByRole('button', {name: 'Harvard'}));
    expect(appAddress.search()).toHaveTextContent(/^\?tab=harvard&page=3$/);
  });

  it('sets a param the address repeats once, in the place of its first value', async () => {
    render(<TestApp at="/?tab=aic&page=3&tab=met"><HarvardChosen/></TestApp>);

    await userEvent.click(screen.getByRole('button', {name: 'Harvard'}));
    expect(appAddress.search()).toHaveTextContent(/^\?tab=harvard&page=3$/);
  });

  it('adds a param the address lacks after the rest', async () => {
    render(<TestApp at="/?page=3"><HarvardChosen/></TestApp>);

    await userEvent.click(screen.getByRole('button', {name: 'Harvard'}));
    expect(appAddress.search()).toHaveTextContent(/^\?page=3&tab=harvard$/);
  });

  it('keeps a param with an empty value when another param is set', async () => {
    render(<TestApp at="/?search=&tab=aic"><HarvardChosen/></TestApp>);

    await userEvent.click(screen.getByRole('button', {name: 'Harvard'}));
    expect(appAddress.search()).toHaveTextContent(/^\?search=&tab=harvard$/);
  });
});

const ThePageReplaced: FC = () => {
  const {without} = useDecodedSearchParams({page: numberParam});
  return <button type="button" onClick={() => without(['page'], {replace: true})}>Replace the address</button>;
};

const ThePageCorrected: FC = () => {
  const {correctedWithout} = useDecodedSearchParams({page: numberParam});
  return <button type="button" onClick={() => correctedWithout(['page'])}>Correct the address</button>;
};

describe('the fragment of an address whose choices change', () => {
  it('should go when a choice replaces the address', async () => {
    render(<TestApp at="/?page=3#part-two"><ThePageReplaced/></TestApp>);

    await userEvent.click(screen.getByRole('button', {name: 'Replace the address'}));
    expect(appAddress.search()).toBeEmptyDOMElement();
    expect(appAddress.fragment()).toBe('');
  });

  it('should stay when the address is corrected in place', async () => {
    render(<TestApp at="/?page=3#part-two"><ThePageCorrected/></TestApp>);

    await userEvent.click(screen.getByRole('button', {name: 'Correct the address'}));
    expect(appAddress.search()).toBeEmptyDOMElement();
    expect(appAddress.fragment()).toBe('#part-two');
  });
});

const NextPage: FC = () => {
  const {addressWith} = useDecodedSearchParams({page: numberParam, tab: schema.string});
  return <CarriedLink to={addressWith({page: 2}, '/')}>Next</CarriedLink>;
};

const SameTabLink: FC = () => {
  const {addressWith} = useDecodedSearchParams({page: numberParam, tab: schema.string});
  return <CarriedLink to={addressWith({tab: 'met', page: undefined}, '/')}>The Met</CarriedLink>;
};

const SameTab: FC = () => {
  const {keep} = useDecodedSearchParams({page: numberParam, tab: schema.string});
  return <button type="button" onClick={() => keep({tab: 'met', page: undefined}, {to: '/met'})}>
    The Met
  </button>;
};

const NoSearch: FC = () => {
  const {without} = useDecodedSearchParams({search: schema.string});
  return <button type="button" onClick={() => without(['search'], {to: '/elsewhere'})}>Clear</button>;
};

describe('a link built from the shown address', () => {
  it('should carry the first value of a name the address repeats, the one the page shows', async () => {
    render(<TestApp at="/?tab=harvard&page=1&tab=met"><NextPage/></TestApp>);

    await userEvent.click(await screen.findByRole('link', {name: 'Next'}));
    expect(appAddress.search()).toHaveTextContent(/^\?tab=harvard&page=2$/);
  });

  it('should keep the value of a name it is given no value for', async () => {
    render(<TestApp at="/?tab=harvard&page=3"><SameTabLink/></TestApp>);

    await userEvent.click(await screen.findByRole('link', {name: 'The Met'}));
    expect(appAddress.search()).toHaveTextContent(/^\?tab=met&page=3$/);
  });
});

describe('a move to another path', () => {
  it('should keep the value of a name it is given no value for', async () => {
    render(<TestApp at="/?tab=harvard&page=3"><SameTab/></TestApp>);

    await userEvent.click(await screen.findByRole('button', {name: 'The Met'}));
    expect(appAddress.shown()).toBe('/met?tab=met&page=3');
  });

  it('should leave out the names it is asked to', async () => {
    render(<TestApp at="/?search=cats&tab=aic"><NoSearch/></TestApp>);

    await userEvent.click(await screen.findByRole('button', {name: 'Clear'}));
    expect(appAddress.shown()).toBe('/elsewhere?tab=aic');
  });
});
