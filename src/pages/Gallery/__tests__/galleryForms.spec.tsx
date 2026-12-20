import {render, waitFor} from '@testing-library/react';
import {freshBrowser} from '@__test_support/freshBrowser';
import {TestApp} from '@__test_support/TestApp';
import {Paths} from '@navigation';
import {aicArtResponse} from '@pages/Gallery/__test_support/fixtures';
import {galleryWall, setupAICEveryPage} from '@pages/Gallery/__test_support';
import {searchPage} from '@pages/Gallery/Search/__test_support';
import {pageControl} from '@pages/Gallery/PageControl/__test_support';
import {galleryForms} from '../galleryForms';

const tab = freshBrowser().tab();
const forRoses = `${Paths.artGallery}?gallery-search=roses`;
const pageTwo = `${Paths.artGallery}?gallery-page=2`;

beforeAll(() => galleryForms({...tab, document}).putBackOnBackAndForward());

describe('moving back through history', () => {
  test('the gallery search drops words typed and shows the address\'s words', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp at={forRoses}/>);
    await galleryWall.framesAppear();
    await searchPage.bar.type(' and lilies');

    tab.goesThroughHistoryTo(forRoses);

    await waitFor(() => expect(searchPage.bar.query()).toHaveValue('roses'));
  });

  test('the gallery page field drops a page typed and shows the address\'s page', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp at={pageTwo}/>);
    await galleryWall.framesAppear();
    await pageControl.typePage('5');

    tab.goesThroughHistoryTo(pageTwo);

    await waitFor(() => expect(pageControl.pageField()).toHaveValue(2));
  });
});
