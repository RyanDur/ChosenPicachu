import {render, waitFor} from '@testing-library/react';
import {appAddress} from '@__test_support/address';
import {TestApp} from '@__test_support/TestApp';
import {HydratedReset} from '@navigation/searchParams/__test_support/HydratedReset';
import {ShownWorld, shownWorld} from '../__test_support/shownWorld';

describe('a link saved with an old name', () => {
  it('is renamed with the Demos’ names on a Demos page', async () => {
    render(<TestApp at="/demos/tables/?world=vanilla"><ShownWorld/></TestApp>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-world=vanilla$/));
  });

  it('is renamed with the Gallery’s names in the Gallery', async () => {
    render(<TestApp at="/gallery/?tab=harvard"><ShownWorld/></TestApp>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?gallery-tab=harvard$/));
  });

  it('is renamed in the Gallery when its address has no slash after the page', async () => {
    render(<TestApp at="/gallery?tab=harvard"><ShownWorld/></TestApp>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?gallery-tab=harvard$/));
  });

  it('keeps its names on a page that renamed none of them', async () => {
    render(<TestApp at="/users/?world=vanilla"><ShownWorld/></TestApp>);

    expect(await shownWorld.onceHydrated()).toHaveTextContent(/^vanilla$/);
    expect(appAddress.search()).toHaveTextContent(/^\?world=vanilla$/);
  });

  it('is renamed before a page drops one of its choices, so the choice stays dropped', async () => {
    render(<TestApp at="/demos/?buckets=5"><HydratedReset/></TestApp>);

    await waitFor(() => expect(appAddress.search()).toBeEmptyDOMElement());
  });
});
