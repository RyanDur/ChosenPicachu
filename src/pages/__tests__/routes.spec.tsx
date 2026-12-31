import {TestApp} from '@__test_support/TestApp';
import {renderCrashedFrame} from '@__test_support/renderCrashedFrame';
import {renderFallbackPage} from '@__test_support/renderFallbackPage';
import {render, waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {Route} from 'react-router';
import {scrollLandings} from '@components/__test_support/scrollLandings';
import {site} from '../__test_support';
import {chartPageAt, demosAt} from '@pages/Demos/__test_support';
import {demoTabs} from '@pages/Demos/DemoTabs/__test_support/demoTabs';
import {practicePage} from '@pages/Practice/__test_support/practicePage';
import {appAddress} from '@__test_support/appAddress';
import {homePage} from '@pages/Home/__test_support/homePage';
import {museumResponses, standInMuseums} from '@components/museums/__test_support';
import {ErrorBoundary as DemosLayoutBoundary, Room as DemosLayout} from '@pages/Demos/route';
import {ErrorBoundary as PracticeBoundary} from '@pages/Practice/route';

describe('page error boundaries', () => {
  test('a crashing page shows the closed room inside the site, even with no boundary of its own', async () => {
    const Boom = () => {
      throw new Error('boom');
    };
    render(
      <TestApp>
        <Route path="/" element={<Boom/>}/>
      </TestApp>,
      {onCaughtError: () => undefined}
    );

    expect(await site.roomSays('This room is closed.')).toBeVisible();
    expect(site.pageTitle()).toHaveTextContent('Closed room');
    expect(await site.nav()).toBeInTheDocument();
    expect(site.frontDoor()).toHaveAttribute('href', Paths.home);
  });

  test('the way home from a crashed page keeps the reader’s choices', async () => {
    const Boom = () => {
      throw new Error('boom');
    };
    render(
      <TestApp at="/?demos-world=vanilla">
        <Route path="/" element={<Boom/>}/>
      </TestApp>,
      {onCaughtError: () => undefined}
    );
    await site.roomSays('This room is closed.');

    await waitFor(() => expect(site.frontDoor()).toHaveAttribute('href', `${Paths.home}?demos-world=vanilla`));
  });

  test('a page that crashes inside the gallery says the room is closed under the gallery\'s own header', async () => {
    const Boom = () => {
      throw new Error('boom');
    };
    render(<TestApp at={Paths.artGallery}><Boom/></TestApp>, {onCaughtError: () => undefined});

    expect(await site.roomSays('This room is closed.')).toBeVisible();
    expect(site.pageTitle()).toHaveTextContent('Gallery');
    expect(await site.nav()).toBeInTheDocument();
  });

  test('a tab that crashes says the room is closed under its own Demos header', async () => {
    const Boom = () => {
      throw new Error('boom');
    };
    render(
      <TestApp at={demosAt('charts')}>
        <Route Component={DemosLayout} ErrorBoundary={DemosLayoutBoundary}>
          <Route path={demosAt('charts')} element={<Boom/>}/>
        </Route>
      </TestApp>,
      {onCaughtError: () => undefined}
    );

    expect(await site.roomSays('This room is closed.')).toBeVisible();
    expect(site.pageTitle()).toHaveTextContent('Demos Charts');
  });

  test('a tutorial that crashes says the room is closed under its own Demos Tables header', async () => {
    const Boom = () => {
      throw new Error('boom');
    };
    render(
      <TestApp at={demosAt('tables/menu')}>
        <Route Component={DemosLayout} ErrorBoundary={DemosLayoutBoundary}>
          <Route path={demosAt('tables/menu')} element={<Boom/>}/>
        </Route>
      </TestApp>,
      {onCaughtError: () => undefined}
    );

    expect(await site.roomSays('This room is closed.')).toBeVisible();
    expect(site.pageTitle()).toHaveAccessibleName('Demos Tables');
  });

  test('keeps the site nav beside a closed room', async () => {
    const Boom = () => {
      throw new Error('boom');
    };
    render(
      <TestApp at={demosAt('charts')}>
        <Route Component={DemosLayout} ErrorBoundary={DemosLayoutBoundary}>
          <Route path={demosAt('charts')} element={<Boom/>}/>
        </Route>
      </TestApp>,
      {onCaughtError: () => undefined}
    );
    await site.roomSays('This room is closed.');

    expect(await site.nav()).toBeInTheDocument();
  });

  test('a Practice tab that crashes says the room is closed under its own Practice header', async () => {
    const Boom = () => {
      throw new Error('boom');
    };
    render(
      <TestApp at={practicePage.address('structure')}>
        <Route path={Paths.practiceTab} element={<Boom/>} ErrorBoundary={PracticeBoundary}/>
      </TestApp>,
      {onCaughtError: () => undefined}
    );

    expect(await site.roomSays('This room is closed.')).toBeVisible();
    expect(site.pageTitle()).toHaveTextContent('Practice Structure');
  });

  test('a crash in the frame around every page still says the room is closed, on a page named the closed site, with the way home', async () => {
    renderCrashedFrame();

    expect(await site.roomSays('This room is closed.')).toBeVisible();
    expect(site.pageTitle()).toHaveTextContent('Closed site');
    expect(site.frontDoor()).toHaveAttribute('href', Paths.home);
  });

  test('a crash in the frame around every page is announced', async () => {
    renderCrashedFrame();

    await site.roomSays('This room is closed.');
    expect(site.announced('This room is closed.')).toBeInTheDocument();
  });

  test('a crash no page catches is reported and announced', async () => {
    const boom = new Error('boom');
    const Boom = () => {
      throw boom;
    };
    const caught: unknown[] = [];
    render(
      <TestApp>
        <Route path="/" element={<Boom/>}/>
      </TestApp>,
      {onCaughtError: error => caught.push(error)}
    );

    await site.roomSays('This room is closed.');
    expect(site.errorsReported()).toHaveTextContent(/^boom$/);
    expect(caught).toEqual([boom]);
    expect(site.announced('This room is closed.')).toBeInTheDocument();
  });

  test('takes the closed room\'s banner down once the reader leaves the room by the rail', async () => {
    const Boom = () => {
      throw new Error('boom');
    };
    render(
      <TestApp at={Paths.games}>
        <Route path={Paths.home} element={<p>home</p>}/>
        <Route path={Paths.games} element={<Boom/>}/>
      </TestApp>,
      {onCaughtError: () => undefined}
    );
    await site.roomSays('This room is closed.');
    expect(site.announcedIfAny('This room is closed.')).toBeInTheDocument();

    await site.followRail('Home');

    await waitFor(() => expect(site.railLink('Home')).toHaveAttribute('aria-current', 'page'));
    expect(site.announcedIfAny('This room is closed.')).not.toBeInTheDocument();
  });

  test('announces a second crash after the reader leaves the first closed room', async () => {
    const Boom = () => {
      throw new Error('boom');
    };
    render(
      <TestApp at={Paths.games}>
        <Route path={Paths.home} element={<p>home</p>}/>
        <Route path={Paths.games} element={<Boom/>}/>
        <Route path={Paths.record} element={<Boom/>}/>
      </TestApp>,
      {onCaughtError: () => undefined}
    );
    await site.roomSays('This room is closed.');
    await site.followRail('Home');
    await waitFor(() => expect(site.railLink('Home')).toHaveAttribute('aria-current', 'page'));

    await site.followRail('Record');

    await site.roomSays('This room is closed.');
    expect(site.announced('This room is closed.')).toBeInTheDocument();
  });

  test('raises a new alert for an unknown address the reader goes Back to from another', async () => {
    render(<TestApp cameFrom="/nowhere/" at="/elsewhere/"/>);
    await site.roomSays('There is no room at this address.');
    const atElsewhere = site.announced('There is no room at this address.');

    await appAddress.back();

    await waitFor(() => expect(appAddress.path()).toHaveTextContent('/nowhere/'));
    expect(site.announced('There is no room at this address.')).not.toBe(atElsewhere);
  });

  test('the way home from an address the site does not know keeps the reader’s choices', async () => {
    render(<TestApp at="/nowhere/?demos-world=vanilla"/>);
    await site.roomSays('There is no room at this address.');

    await waitFor(() => expect(site.frontDoor()).toHaveAttribute('href', `${Paths.home}?demos-world=vanilla`));
  });

  test('an address the site does not know says so, inside the site', async () => {
    render(<TestApp at="/nowhere/"/>);

    expect(await site.roomSays('There is no room at this address.')).toBeVisible();
    expect(site.pageTitle()).toHaveTextContent('No such room');
    expect(site.frontDoor()).toHaveAttribute('href', Paths.home);
    expect(await site.nav()).toBeInTheDocument();
    expect(site.announced('There is no room at this address.')).toBeInTheDocument();
  });

  test('takes the missing room\'s banner down once the reader leaves the room by the rail', async () => {
    render(<TestApp at="/nowhere/"/>);
    await site.roomSays('There is no room at this address.');
    expect(site.announcedIfAny('There is no room at this address.')).toBeInTheDocument();

    await site.followRail('Home');

    await waitFor(() => expect(site.railLink('Home')).toHaveAttribute('aria-current', 'page'));
    expect(site.announcedIfAny('There is no room at this address.')).not.toBeInTheDocument();
  });

  test('the old address of the game that was never built is no room, with Games still current', async () => {
    render(<TestApp at={`${Paths.games}colorGame`}/>);

    expect(await site.roomSays('There is no room at this address.')).toBeVisible();
    expect(site.pageTitle()).toHaveTextContent('No such room');
    expect(site.railLink('Games')).toHaveAttribute('aria-current', 'page');
  });
});

describe('a room still loading', () => {
  const loading = (at = '/') => render(<TestApp at={at}><Route path={at}
    lazy={() => new Promise(() => undefined)}/></TestApp>);

  test('stands in the site under the site’s own name, and is not called closed', async () => {
    loading();

    expect(await appAddress.drawn()).toBe('/');
    expect(await site.titled('Chosen Picachu')).toBeVisible();
    expect(site.room()).toBeInTheDocument();
    expect(site.closedRoomIfAny()).not.toBeInTheDocument();
  });

  test('marks the page whose room is still loading', async () => {
    loading(demosAt('tables'));

    expect(await site.currentPages()).toEqual(['Demos']);
  });

  test('the fallback page the server draws leaves every page on the rail unmarked', async () => {
    renderFallbackPage();

    expect(await site.unmarkedRail()).toBe(true);
  });
});

describe('the skeleton', () => {
  test('the site nav stands on its own and comes before the main content', async () => {
    render(<TestApp at="/"/>);
    await site.pageTitled();

    const nav = await site.nav();
    expect(site.asideIfAny()).not.toBeInTheDocument();
    expect(nav.compareDocumentPosition(site.main())).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  test('the site nav and Feedback sit together in a region named for what it holds', async () => {
    render(<TestApp at="/"/>);
    await site.pageTitled();

    expect(await site.railHoldsNav()).toBeInTheDocument();
    expect(await site.railHoldsFeedback()).toBeInTheDocument();
  });
});

describe('the rail lists the site’s pages', () => {
  test('should list Home, Record, Practice, Demos, Users, Gallery, Games and Repo, in that order', async () => {
    render(<TestApp at={Paths.users}/>);

    expect(await site.railNames()).toEqual(['Home', 'Record', 'Practice', 'Demos', 'Users', 'Gallery', 'Games', 'Repo']);
  });

  test('should take the reader to the record from the rail', async () => {
    render(<TestApp at={Paths.users}/>);

    await site.followRail('Record');

    expect(await site.titled('The record')).toBeInTheDocument();
    expect(await site.currentPages()).toEqual(['Record']);
  });
});

describe('a link saved to the old Development address', () => {
  test('should land on the Practice page, on the tab it named', async () => {
    render(<TestApp at="/development/?tab=presentation"/>);

    expect(await appAddress.movedOnFrom('/development/?tab=presentation')).toBe(practicePage.address('presentation'));
    expect(site.pageTitle()).toHaveTextContent('Practice Presentation');
  });

  test('should return to the page it was followed from on Back', async () => {
    render(<TestApp cameFrom={Paths.record} at="/development/?tab=presentation"/>);
    await practicePage.arrivedOn('Presentation');

    await appAddress.back();

    expect(await appAddress.movedOnFrom(practicePage.address('presentation'))).toBe(Paths.record);
  });

  test('should land a former tab name on the tab it became', async () => {
    render(<TestApp at="/development/?tab=dynamic"/>);

    expect(await appAddress.movedOnFrom('/development/?tab=dynamic')).toBe(practicePage.address('behavior'));
    expect(site.pageTitle()).toHaveTextContent('Practice Behavior');
  });
});

describe('the rail takes the reader to Practice', () => {
  test('should land on the Structure tab', async () => {
    render(<TestApp at={Paths.users}/>);

    await site.followRail('Practice');

    expect(await site.titled('Practice Structure')).toBeInTheDocument();
    expect(await site.currentPages()).toEqual(['Practice']);
  });
});

describe('the rail goes straight to the first tab', () => {
  test('should link Demos to its Accordions tab', async () => {
    render(<TestApp at={Paths.home}/>);

    await site.nav();

    expect(site.railLink('Demos')).toHaveAttribute('href', demosAt('accordions'));
  });

  test('should link Practice to its Structure tab', async () => {
    render(<TestApp at={Paths.home}/>);

    await site.nav();

    expect(site.railLink('Practice')).toHaveAttribute('href', practicePage.address('structure'));
  });

  test('should link Gallery to the Art Institute\'s first page of eight works', async () => {
    render(<TestApp at={Paths.home}/>);

    await site.nav();

    expect(site.railLink('Gallery')).toHaveAttribute('href', `${Paths.artGallery}?gallery-page=1&gallery-size=8&gallery-tab=aic`);
  });

  test('should keep the reader’s gallery search on the rail’s gallery link, since a search is one of their choices', async () => {
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=harvard&gallery-page=5&gallery-search=lilies`}/>);

    await site.nav();

    expect(site.railLink('Gallery'))
      .toHaveAttribute('href', `${Paths.artGallery}?gallery-tab=aic&gallery-page=1&gallery-search=lilies&gallery-size=8`);
  });

  test('should leave the open user out of the rail’s users link, which opens an empty form to add one', async () => {
    render(<TestApp at={`${Paths.users}?demos-world=vanilla&users-id=X&users-mode=edit`}/>);

    await site.nav();

    expect(site.railLink('Users')).toHaveAttribute('href', `${Paths.users}?demos-world=vanilla`);
  });

  test('should open an empty form from the rail’s users link, though another page’s address holds the open user by its old names', async () => {
    render(<TestApp at={demosAt('tables', '?id=X&mode=edit')}/>);

    await site.followRail('Users');

    await waitFor(() => expect(appAddress.shown()).toBe(`${Paths.users}?demos-place=tables`));
  });

  test('should carry everything the address holds on every page link, the gallery link setting its own choices', async () => {
    render(<TestApp at={demosAt('tables', '?demos-world=vanilla&gallery-tab=harvard&gallery-page=2')}/>);

    await site.nav();

    expect(site.railLink('Users'))
      .toHaveAttribute('href', `${Paths.users}?demos-world=vanilla&gallery-tab=harvard&gallery-page=2&demos-place=tables`);
    expect(site.railLink('Gallery'))
      .toHaveAttribute('href', `${Paths.artGallery}?demos-world=vanilla&gallery-tab=aic&gallery-page=1&demos-place=tables&gallery-size=8`);
  });
});

describe('the rail opens each section where the reader left it', () => {
  test('should open Practice on the tab the reader left for the Record', async () => {
    render(<TestApp at={practicePage.address('behavior')}/>);
    await site.followRail('Record');
    await site.arrivedAt('Record');

    await site.followRail('Practice');

    await waitFor(() => expect(appAddress.path()).toHaveTextContent(practicePage.address('behavior')));
  });

  test('should leave the Practice place out of the address once Practice is open again', async () => {
    render(<TestApp at={practicePage.address('behavior')}/>);
    await site.followRail('Record');
    await site.arrivedAt('Record');
    expect(appAddress.search()).toHaveTextContent('practice-place');

    await site.followRail('Practice');

    await site.arrivedAt('Practice');
    expect(appAddress.search()).not.toHaveTextContent('practice-place');
  });

  test('should open the Demos on the part the reader left for the Gallery, with their choices', async () => {
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
    render(<TestApp at={demosAt('tables/the-still-table', '?demos-world=vanilla')}/>);
    await site.followRail('Gallery');
    await site.arrivedAt('Gallery');

    await site.followRail('Demos');

    await waitFor(() => expect(appAddress.path()).toHaveTextContent(demosAt('tables/the-still-table')));
    expect(appAddress.search()).toHaveTextContent(/[?&]demos-world=vanilla(&|$)/);
  });

  test('should open the Demos on the part a shared Gallery link holds', async () => {
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&demos-place=tables%2Fthe-still-table`}/>);

    await site.nav();

    expect(site.railLink('Demos')).toHaveAttribute('href', demosAt('tables/the-still-table', '?gallery-tab=aic'));
  });

  test('should open the Demos on their first tab when the place a link holds names no demo', async () => {
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&demos-place=tables%2Fno-such-part`}/>);

    await site.nav();

    expect(site.railLink('Demos')).toHaveAttribute('href', demosAt('accordions', '?gallery-tab=aic'));
  });

  test('should open Practice on its first tab when the place a link holds names no tab', async () => {
    render(<TestApp at={`${Paths.record}?practice-place=nonsense`}/>);

    await site.nav();

    expect(site.railLink('Practice')).toHaveAttribute('href', practicePage.address('structure'));
  });

  test('should open the Demos on their first tab from a part that crashed, so the reader can leave it', async () => {
    const Boom = () => {
      throw new Error('boom');
    };
    render(
      <TestApp at={demosAt('tables/menu')}>
        <Route Component={DemosLayout} ErrorBoundary={DemosLayoutBoundary}>
          <Route path={demosAt('tables/menu')} element={<Boom/>}/>
        </Route>
      </TestApp>,
      {onCaughtError: () => undefined}
    );
    await site.roomSays('This room is closed.');

    expect(site.railLink('Demos')).toHaveAttribute('href', demosAt('accordions'));
  });

  test('should open the Demos from the home page’s link on the part the reader left', async () => {
    render(<TestApp at={demosAt('tables/menu')}/>);
    await site.followRail('Home');
    await site.arrivedAt('Home');

    await homePage.follow('Open the Demos');

    await waitFor(() => expect(appAddress.path()).toHaveTextContent(demosAt('tables/menu')));
  });

  test('should open Practice from the home page’s link on the tab the reader left', async () => {
    render(<TestApp at={practicePage.address('behavior')}/>);
    await site.followRail('Home');
    await site.arrivedAt('Home');

    await homePage.follow('Read the Practice');

    await waitFor(() => expect(appAddress.path()).toHaveTextContent(practicePage.address('behavior')));
  });

  test('should open Practice on the tab the reader left, after the Demos open on their saved tab', async () => {
    render(<TestApp at={`${Paths.demos}?practice-place=behavior`}/>);
    await waitFor(() => expect(appAddress.path()).toHaveTextContent(new RegExp(`^${demosAt('accordions')}$`)));

    await site.followRail('Practice');

    await waitFor(() => expect(appAddress.path()).toHaveTextContent(practicePage.address('behavior')));
  });

  test('should open the Demos on the part a link left, at their address typed without its slash', async () => {
    render(<TestApp at={`${Paths.demos.replace(/\/$/, '')}?demos-place=tables%2Fmenu`}/>);

    await waitFor(() => expect(appAddress.path()).toHaveTextContent(demosAt('tables/menu')));
  });

  test('should open the Demos from the home page’s link on their first tab when the place names no demo', async () => {
    render(<TestApp at={`${Paths.home}?demos-place=tables%2Fno-such-part`}/>);

    await homePage.follow('Open the Demos');

    await waitFor(() => expect(appAddress.path()).toHaveTextContent(demosAt('accordions')));
  });
});

describe('the rail says which page the reader is on', () => {
  test('should announce Home as the current page, and no other', async () => {
    render(<TestApp at={Paths.home}/>);

    expect(await site.currentPages()).toEqual(['Home']);
  });

  test('should announce Demos as the current page, and no other', async () => {
    render(<TestApp at={Paths.demos}/>);

    expect(await site.currentPages()).toEqual(['Demos']);
  });

  test('should announce Demos as the current page on a Demos tab, and no other', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    expect(await site.currentPages()).toEqual(['Demos']);
  });

  test('should announce Users as the current page, and no other', async () => {
    render(<TestApp at={Paths.users}/>);

    expect(await site.currentPages()).toEqual(['Users']);
  });

  test('should announce Gallery as the current page on a page of a museum, and no other', async () => {
    render(<TestApp at={`${Paths.artGallery}?gallery-page=3&gallery-size=8&gallery-tab=aic`}/>);

    expect(await site.currentPages()).toEqual(['Gallery']);
  });

  test('should announce Games as the current page, and no other', async () => {
    render(<TestApp at={Paths.games}/>);

    expect(await site.currentPages()).toEqual(['Games']);
  });

  test('should announce Record as the current page, and no other', async () => {
    render(<TestApp at={Paths.record}/>);

    expect(await site.currentPages()).toEqual(['Record']);
  });

  test('should announce Practice as the current page, and no other', async () => {
    render(<TestApp at={Paths.practice}/>);

    expect(await site.currentPages()).toEqual(['Practice']);
  });

  test('should announce Practice as the current page on a Practice tab, and no other', async () => {
    render(<TestApp at={practicePage.address('presentation')}/>);

    expect(await site.currentPages()).toEqual(['Practice']);
  });

  test('should announce Demos as the current page on a chart part, and no other', async () => {
    render(<TestApp at={chartPageAt('the-workspace')}/>);

    expect(await site.currentPages()).toEqual(['Demos']);
  });

  test('should move the mark to the page the reader follows, and keep the reader on it', async () => {
    site.putsRailOnShow();
    render(<TestApp at={Paths.home}/>);
    expect(site.railLink('Home')).toHaveAttribute('aria-current', 'page');

    await site.followRail('Demos');

    await waitFor(() => expect(site.railLink('Demos')).toHaveAttribute('aria-current', 'page'));
    expect(site.railLink('Demos')).toHaveFocus();
    expect(site.railLink('Home')).not.toHaveAttribute('aria-current');
  });

  test('should keep the reader on the rail link they follow out of a closed room', async () => {
    site.putsRailOnShow();
    const Boom = () => {
      throw new Error('boom');
    };
    render(
      <TestApp at={Paths.games}><Route path={Paths.games} element={<Boom/>}/></TestApp>,
      {onCaughtError: () => undefined}
    );
    await site.roomSays('This room is closed.');

    await site.followRail('Home');

    await waitFor(() => expect(site.railLink('Home')).toHaveAttribute('aria-current', 'page'));
    expect(site.railLink('Home')).toHaveFocus();
  });

  test('should leave focus to the platform after a link followed from the page itself', async () => {
    render(<TestApp at={Paths.home}/>);
    await homePage.arrived();

    await homePage.follow('Read the Record');

    await waitFor(() => expect(site.railLink('Record')).toHaveAttribute('aria-current', 'page'));
    expect(site.railLink('Record')).not.toHaveFocus();
  });
});

describe('leaving a page', () => {
  test('a new page starts at the top', async () => {
    render(<TestApp at="/"/>);
    await site.pageTitled();
    const landings = scrollLandings.record();

    await site.followRail('Record');

    await waitFor(() => expect(landings).toContainEqual(scrollLandings.topOf('page')));
  });

  test('switching Demos tabs keeps the reader where they were on the page', async () => {
    render(<TestApp at={demosAt('accordions')}/>);
    await demoTabs.arrivedOn('Accordions');
    const landings = scrollLandings.record();

    await demoTabs.open('Charts');

    await site.titled('Demos Charts');
    expect(landings).toEqual([]);
  });

  test('switching Practice tabs keeps the reader where they were on the page', async () => {
    render(<TestApp at={practicePage.address('structure')}/>);
    await practicePage.arrivedOn('Structure');
    const landings = scrollLandings.record();

    await practicePage.pickTab('Behavior');

    await site.titled('Practice Behavior');
    expect(landings).toEqual([]);
  });

  test('arriving at a place on the page keeps that place', async () => {
    const landings = scrollLandings.record();

    render(<TestApp at={`${Paths.record}#the-record`}/>);
    await site.pageTitled();

    expect(landings).toEqual([]);
  });
});

describe('the root path', () => {
  test('opens the front door', async () => {
    render(<TestApp at="/"/>);

    expect(await site.pageTitled()).toHaveTextContent('The three languages');
  });
});
