import {TestApp} from '@__test_support/TestApp';
import {GalleryProviders} from '@pages/Gallery/GalleryProviders';
import {allRequests} from '@__test_support/allRequests';
import {requestLog} from '@__test_support/requestLog';
import {environment} from '@transport';
import {render, waitFor} from '@testing-library/react';
import {ArtGallery} from '@pages/Gallery/ArtGallery';
import {Museum} from '@components/museums/museum';
import {museumResponses, standInMuseums} from '@components/museums/__test_support';
import {test} from 'vitest';
import {Paths} from '@navigation';
import {site} from '@pages/__test_support';
import {artGallery} from '@pages/Gallery/ArtGallery/__test_support';

describe('The gallery.', () => {
  test('loads the wall exactly once on mount', async () => {
    const wallsAsked = requestLog.answered(answered => answered.href.startsWith(`${environment.aicDomain}/search`) ? answered.href : null);
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
    render(<TestApp at={Paths.artGallery}/>);

    await artGallery.framesAppear();

    expect(wallsAsked).toHaveLength(1);
  });

  test('only the first rows race for the wire; the rest wait below the fold', async () => {
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
    render(<TestApp at={Paths.artGallery}/>);

    const pictures = await artGallery.pictures();
    expect(pictures.length).toBeGreaterThan(6);
    pictures.slice(0, 6).forEach(img => expect(img).not.toHaveAttribute('loading', 'lazy'));
    pictures.slice(6).forEach(img => expect(img).toHaveAttribute('loading', 'lazy'));
  });

  test('only the first piece is asked for at high priority', async () => {
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
    render(<TestApp at={Paths.artGallery}/>);

    const pictures = await artGallery.pictures();
    expect(pictures[0]).toHaveAttribute('fetchpriority', 'high');
    pictures.slice(1).forEach(img => expect(img).not.toHaveAttribute('fetchpriority', 'high'));
  });

  test('the loading sign stands until the art arrives, and no frame before it', async () => {
    const wallsAsked = artGallery.wallsAsked();
    const artArrives = standInMuseums.aic.holdsAllArt(museumResponses.aic.allArt);
    render(<TestApp at={Paths.artGallery}/>);

    await waitFor(() => expect(wallsAsked).not.toHaveLength(0));
    expect(artGallery.loadingSign()).toBeInTheDocument();
    expect(artGallery.frames()).toEqual([]);

    artArrives();

    await waitFor(() => expect(artGallery.loadingSign()).not.toBeInTheDocument());
  });

  test('a museum with nothing to show leaves the wall empty', async () => {
    standInMuseums.aic.answersAllArt({...museumResponses.aic.allArt, data: []}, {page: 1, search: 'g', limit: 8});
    render(<TestApp at={`${Paths.artGallery}?gallery-page=1&gallery-search=g&gallery-size=8&gallery-tab=${Museum.AIC}`}><GalleryProviders gallery={Paths.artGallery}><ArtGallery/></GalleryProviders></TestApp>);

    expect(await artGallery.standIn('the museum answered with nothing')).toBeInTheDocument();
    expect(artGallery.frames()).toEqual([]);
    expect(artGallery.loadingSign()).not.toBeInTheDocument();
  });

  test('a museum that cannot be reached leaves the wall empty, and says so', async () => {
    allRequests.failToConnect();

    render(<TestApp at={`${Paths.artGallery}?gallery-page=23&gallery-search=g&gallery-size=8&gallery-tab=${Museum.HARVARD}`}><GalleryProviders gallery={Paths.artGallery}><ArtGallery/></GalleryProviders></TestApp>);

    expect(await artGallery.standIn('the museum refused to answer')).toBeInTheDocument();
    expect(artGallery.frames()).toEqual([]);
    expect(artGallery.loadingSign()).not.toBeInTheDocument();
    expect(site.announced('the museum could not be reached')).toBeInTheDocument();
  });
});
