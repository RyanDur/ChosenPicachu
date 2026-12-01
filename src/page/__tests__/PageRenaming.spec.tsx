import {FC} from 'react';
import {render, screen, waitFor} from '@testing-library/react';
import {appAddress} from '@__test_support/address';
import {TestApp} from '@__test_support/TestApp';
import {useSearchParamsOnceHydrated} from '@navigation/search-params';
import {StartedAgainOnceHydrated} from '@navigation/search-params/__test_support/StartedAgainOnceHydrated';

const ShownSearch: FC = () => <output aria-label="shown search">{useSearchParamsOnceHydrated().toString()}</output>;

const shownSearch = (): Promise<HTMLElement> => screen.findByRole('status', {name: 'shown search'});

describe('a link saved with an old name', () => {
  it('is renamed with the Demos’ names on a Demos page', async () => {
    render(<TestApp at="/demos/tables/?world=vanilla"><ShownSearch/></TestApp>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-world=vanilla$/));
  });

  it('is renamed with the Gallery’s names in the Gallery', async () => {
    render(<TestApp at="/gallery/?tab=harvard"><ShownSearch/></TestApp>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?gallery-tab=harvard$/));
  });

  it('is renamed in the Gallery when its address has no slash after the page', async () => {
    render(<TestApp at="/gallery?tab=harvard"><ShownSearch/></TestApp>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?gallery-tab=harvard$/));
  });

  it('keeps its names on a page that renamed none of them', async () => {
    render(<TestApp at="/users/?world=vanilla"><ShownSearch/></TestApp>);

    await waitFor(async () => expect(await shownSearch()).toHaveTextContent(/^world=vanilla$/));
    expect(appAddress.search()).toHaveTextContent(/^\?world=vanilla$/);
  });

  it('is renamed before a page drops one of its choices, so the choice stays dropped', async () => {
    render(<TestApp at="/demos/?buckets=5"><StartedAgainOnceHydrated/></TestApp>);

    await waitFor(() => expect(appAddress.search()).toBeEmptyDOMElement());
  });
});
