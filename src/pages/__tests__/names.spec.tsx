import {render, waitFor} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {renderCrashedFrame} from '@__test_support/crashedFrame';
import {chartPageAt, demosAt, demoTabs} from '@pages/Demos/__test_support';
import {chartPage} from '@pages/Demos/Charts/__test_support';
import {Route} from 'react-router';
import {Paths} from '@navigation';
import {accordionPartListings} from '@pages/Demos/Accordions/part-pages';
import {chartPartListings} from '@pages/Demos/Charts';
import {closedListings} from '@page';
import {demoTabListings} from '@pages/Demos';
import {galleryListing} from '@pages/Gallery';
import {gamesListing} from '@pages/Games';
import {homeListing} from '@pages/Home';
import {noRoomListing} from '@pages/NoRoom';
import {practiceTabListings} from '@pages/Practice';
import {recordListing} from '@pages/Record';
import {tablePartListings, tableTutorialListings} from '@pages/Demos/Tables';
import {usersListing} from '@pages/Users';
import {zIndexPartListings} from '@pages/Demos/ZIndexDemo/part-pages';
import {recordPage} from '@pages/Record/__test_support/record';
import {practiceAt} from '@pages/Practice/__test_support/practice';
import {aicArtResponse, anAICPieceResponse} from '@pages/Gallery/__test_support/fixtures';
import {galleryWall, heldAICArtPieceResponse, setupAICAllArtResponse, setupAICArtPieceResponse} from '@pages/Gallery/__test_support';

const described = (): string | null => document.head.querySelector('meta[name="description"]')?.getAttribute('content') ?? null;

describe('each page is named where a search shows it', () => {
  test('should describe the record by as many moments as its timeline holds', async () => {
    render(<TestApp at={Paths.record}/>);

    expect(described()).toContain(`in ${await recordPage.momentsTold()} moments`);
  });

  test('should give the home page its own title and description', async () => {
    render(<TestApp at={Paths.home}/>);

    await waitFor(() => expect(document.title).toBe(homeListing.title));
    expect(described()).toBe(homeListing.description);
  });

  test('should give the accordions tab its own title and description', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    await waitFor(() => expect(document.title).toBe(demoTabListings.accordions.title));
    expect(described()).toBe(demoTabListings.accordions.description);
  });

  test('should give the z-index tab its own title and description', async () => {
    render(<TestApp at={demosAt('z-index')}/>);

    await waitFor(() => expect(document.title).toBe(demoTabListings['z-index'].title));
    expect(described()).toBe(demoTabListings['z-index'].description);
  });

  test('should give the drag sort tab its own title and description', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    await waitFor(() => expect(document.title).toBe(demoTabListings['drag-and-drop'].title));
    expect(described()).toBe(demoTabListings['drag-and-drop'].description);
  });

  test('should give the charts tab its own title and description', async () => {
    render(<TestApp at={demosAt('charts')}/>);

    await waitFor(() => expect(document.title).toBe(demoTabListings.charts.title));
    expect(described()).toBe(demoTabListings.charts.description);
  });

  test('should give the tables tab its own title and description', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    await waitFor(() => expect(document.title).toBe(demoTabListings.tables.title));
    expect(described()).toBe(demoTabListings.tables.description);
  });

  test('should give a box remembers the fold’s page its own title and description', async () => {
    render(<TestApp at={demosAt('accordions/a-box-remembers-the-fold')}/>);

    await waitFor(() => expect(document.title).toBe(accordionPartListings['a-box-remembers-the-fold'].title));
    expect(described()).toBe(accordionPartListings['a-box-remembers-the-fold'].description);
  });

  test('should give the max-height guess’s page its own title and description', async () => {
    render(<TestApp at={demosAt('accordions/the-max-height-guess')}/>);

    await waitFor(() => expect(document.title).toBe(accordionPartListings['the-max-height-guess'].title));
    expect(described()).toBe(accordionPartListings['the-max-height-guess'].description);
  });

  test('should give what the platform gives now’s page its own title and description', async () => {
    render(<TestApp at={demosAt('accordions/what-the-platform-gives-now')}/>);

    await waitFor(() => expect(document.title).toBe(accordionPartListings['what-the-platform-gives-now'].title));
    expect(described()).toBe(accordionPartListings['what-the-platform-gives-now'].description);
  });

  test('should give how a sliding fold moves’ page its own title and description', async () => {
    render(<TestApp at={demosAt('accordions/how-a-sliding-fold-moves')}/>);

    await waitFor(() => expect(document.title).toBe(accordionPartListings['how-a-sliding-fold-moves'].title));
    expect(described()).toBe(accordionPartListings['how-a-sliding-fold-moves'].description);
  });

  test('should give the measured height’s page its own title and description', async () => {
    render(<TestApp at={demosAt('accordions/the-measured-height')}/>);

    await waitFor(() => expect(document.title).toBe(accordionPartListings['the-measured-height'].title));
    expect(described()).toBe(accordionPartListings['the-measured-height'].description);
  });

  test('should give the page for why Third is on top its own title and description', async () => {
    render(<TestApp at={demosAt('z-index/why-third-is-on-top')}/>);

    await waitFor(() => expect(document.title).toBe(zIndexPartListings['why-third-is-on-top'].title));
    expect(described()).toBe(zIndexPartListings['why-third-is-on-top'].description);
  });

  test('should give the page for how position places a box its own title and description', async () => {
    render(<TestApp at={demosAt('z-index/how-position-places-a-box')}/>);

    await waitFor(() => expect(document.title).toBe(zIndexPartListings['how-position-places-a-box'].title));
    expect(described()).toBe(zIndexPartListings['how-position-places-a-box'].description);
  });

  test('should give the page for why 9999 still loses its own title and description', async () => {
    render(<TestApp at={demosAt('z-index/why-9999-still-loses')}/>);

    await waitFor(() => expect(document.title).toBe(zIndexPartListings['why-9999-still-loses'].title));
    expect(described()).toBe(zIndexPartListings['why-9999-still-loses'].description);
  });

  test('should give the page for what else forms a stacking context its own title and description', async () => {
    render(<TestApp at={demosAt('z-index/what-else-forms-a-stacking-context')}/>);

    await waitFor(() => expect(document.title).toBe(zIndexPartListings['what-else-forms-a-stacking-context'].title));
    expect(described()).toBe(zIndexPartListings['what-else-forms-a-stacking-context'].description);
  });

  test('should give the page for why the popover wins its own title and description', async () => {
    render(<TestApp at={demosAt('z-index/why-the-popover-wins')}/>);

    await waitFor(() => expect(document.title).toBe(zIndexPartListings['why-the-popover-wins'].title));
    expect(described()).toBe(zIndexPartListings['why-the-popover-wins'].description);
  });

  test('should give the page for a modal with the dialog element its own title and description', async () => {
    render(<TestApp at={demosAt('z-index/a-modal-with-the-dialog-element')}/>);

    await waitFor(() => expect(document.title).toBe(zIndexPartListings['a-modal-with-the-dialog-element'].title));
    expect(described()).toBe(zIndexPartListings['a-modal-with-the-dialog-element'].description);
  });

  test('should give the page for why a fixed banner still loses its own title and description', async () => {
    render(<TestApp at={demosAt('z-index/why-a-fixed-banner-still-loses')}/>);

    await waitFor(() => expect(document.title).toBe(zIndexPartListings['why-a-fixed-banner-still-loses'].title));
    expect(described()).toBe(zIndexPartListings['why-a-fixed-banner-still-loses'].description);
  });

  test('should give the page for let’s build this feature its own title and description', async () => {
    render(<TestApp at={demosAt('z-index/lets-build-this-feature')}/>);

    await waitFor(() => expect(document.title).toBe(zIndexPartListings['lets-build-this-feature'].title));
    expect(described()).toBe(zIndexPartListings['lets-build-this-feature'].description);
  });

  test('should give the tutorial Move a column its own title and description', async () => {
    render(<TestApp at={demosAt('tables/column')}/>);

    await waitFor(() => expect(document.title).toBe(tableTutorialListings.column.title));
    expect(described()).toBe(tableTutorialListings.column.description);
  });

  test('should give the tutorial Move a row its own title and description', async () => {
    render(<TestApp at={demosAt('tables/row')}/>);

    await waitFor(() => expect(document.title).toBe(tableTutorialListings.row.title));
    expect(described()).toBe(tableTutorialListings.row.description);
  });

  test('should give the tutorial Order the rows by a measure its own title and description', async () => {
    render(<TestApp at={demosAt('tables/menu')}/>);

    await waitFor(() => expect(document.title).toBe(tableTutorialListings.menu.title));
    expect(described()).toBe(tableTutorialListings.menu.description);
  });

  test('should give the tutorial Widen a column its own title and description', async () => {
    render(<TestApp at={demosAt('tables/resize')}/>);

    await waitFor(() => expect(document.title).toBe(tableTutorialListings.resize.title));
    expect(described()).toBe(tableTutorialListings.resize.description);
  });

  test('should give the need and its clues its own title and description', async () => {
    render(<TestApp at={demosAt('tables/the-need-and-its-clues')}/>);

    await waitFor(() => expect(document.title).toBe(tablePartListings['the-need-and-its-clues'].title));
    expect(described()).toBe(tablePartListings['the-need-and-its-clues'].description);
  });

  test('should give the price line’s page its own title and description', async () => {
    render(<TestApp at={chartPageAt('price')}/>);

    await waitFor(() => expect(document.title).toBe(chartPartListings.price.title));
    expect(described()).toBe(chartPartListings.price.description);
  });

  test('should give the pie’s page its own title and description', async () => {
    render(<TestApp at={chartPageAt('pie')}/>);

    await waitFor(() => expect(document.title).toBe(chartPartListings.pie.title));
    expect(described()).toBe(chartPartListings.pie.description);
  });

  test('should give the users page its own title and description', async () => {
    render(<TestApp at={Paths.users}/>);

    await waitFor(() => expect(document.title).toBe(usersListing.title));
    expect(described()).toBe(usersListing.description);
  });

  test('should give the gallery its own title and description', async () => {
    render(<TestApp at={`${Paths.artGallery}?gallery-page=1&gallery-size=8&gallery-tab=aic`}/>);

    await waitFor(() => expect(document.title).toBe(galleryListing.title));
    expect(described()).toBe(galleryListing.description);
  });

  test('should give the games page its own title and description', async () => {
    render(<TestApp at={Paths.games}/>);

    await waitFor(() => expect(document.title).toBe(gamesListing.title));
    expect(described()).toBe(gamesListing.description);
  });

  test('should give the record its own title', async () => {
    render(<TestApp at={Paths.record}/>);

    await waitFor(() => expect(document.title).toBe(recordListing.title));
  });

  test('should give the practice page Structure’s title and description when no tab is named', async () => {
    render(<TestApp at={Paths.practice}/>);

    await waitFor(() => expect(document.title).toBe(practiceTabListings.structure.title));
    expect(described()).toBe(practiceTabListings.structure.description);
  });

  test('should give practice’s structure tab its own title and description', async () => {
    render(<TestApp at={practiceAt('structure')}/>);

    await waitFor(() => expect(document.title).toBe(practiceTabListings.structure.title));
    expect(described()).toBe(practiceTabListings.structure.description);
  });

  test('should give practice’s presentation tab its own title and description', async () => {
    render(<TestApp at={practiceAt('presentation')}/>);

    await waitFor(() => expect(document.title).toBe(practiceTabListings.presentation.title));
    expect(described()).toBe(practiceTabListings.presentation.description);
  });

  test('should give practice’s behavior tab its own title and description', async () => {
    render(<TestApp at={practiceAt('behavior')}/>);

    await waitFor(() => expect(document.title).toBe(practiceTabListings.behavior.title));
    expect(described()).toBe(practiceTabListings.behavior.description);
  });

  test('should give an address with no room its own title and description', async () => {
    render(<TestApp at="/nowhere/"/>);

    await waitFor(() => expect(document.title).toBe(noRoomListing.title));
    expect(described()).toBe(noRoomListing.description);
  });

  test('should name the closed room for what it is when a page breaks', async () => {
    const Broken = () => {
      throw new Error('broken');
    };

    render(<TestApp><Route path="/" element={<Broken/>}/></TestApp>, {onCaughtError: () => undefined});

    await waitFor(() => expect(document.title).toBe(closedListings.room.title));
    expect(described()).toBe(closedListings.room.description);
  });

  test('should name the closed site for what it is when the frame around every page breaks', async () => {
    renderCrashedFrame();

    await waitFor(() => expect(document.title).toBe(closedListings.site.title));
    expect(described()).toBe(closedListings.site.description);
  });

  test('should give a room still loading the site’s own title and description', async () => {
    render(<TestApp><Route path="/" lazy={() => new Promise(() => undefined)}/></TestApp>);

    await waitFor(() => expect(document.title).toBe(homeListing.title));
    expect(described()).toBe(homeListing.description);
  });

  describe('an artwork’s page', () => {
    const piece = aicArtResponse.data[0];

    test('should carry the artwork’s title and its artist', async () => {
      setupAICAllArtResponse(aicArtResponse);
      setupAICArtPieceResponse(anAICPieceResponse(piece), piece.id);
      render(<TestApp at={Paths.artGallery}/>);

      await galleryWall.openPiece(piece.title);

      await waitFor(() => expect(document.title).toBe(`${piece.title} · Gallery · Chosen Picachu`));
      expect(described()).toBe(`${piece.title}, by ${piece.artist_display}, from the gallery’s wall.`);
    });

    test('should leave the artist out when the museum names none', async () => {
      setupAICAllArtResponse(aicArtResponse);
      setupAICArtPieceResponse(anAICPieceResponse({...piece, artist_display: ''}), piece.id);
      render(<TestApp at={Paths.artGallery}/>);

      await galleryWall.openPiece(piece.title);

      await waitFor(() => expect(document.title).toBe(`${piece.title} · Gallery · Chosen Picachu`));
      expect(described()).toBe(`${piece.title}, from the gallery’s wall.`);
    });

    test('should carry the gallery’s words until the museum answers', async () => {
      setupAICAllArtResponse(aicArtResponse);
      const answer = heldAICArtPieceResponse(anAICPieceResponse(piece), piece.id);
      render(<TestApp at={Paths.artGallery}/>);

      await galleryWall.openPiece(piece.title);

      await galleryWall.pieceStillComing();
      expect(document.title).toBe(galleryListing.title);
      expect(described()).toBe(galleryListing.description);
      answer();
      await waitFor(() => expect(document.title).toBe(`${piece.title} · Gallery · Chosen Picachu`));
    });
  });

  test('should carry the new tab’s title and description when the reader moves to it', async () => {
    render(<TestApp at={demosAt('accordions')}/>);
    await waitFor(() => expect(document.title).toBe(demoTabListings.accordions.title));

    await demoTabs.open('Z-index');

    await waitFor(() => expect(document.title).toBe(demoTabListings['z-index'].title));
    expect(described()).toBe(demoTabListings['z-index'].description);
  });

  test('should describe the price chart’s page with the story its tutorial tells', async () => {
    render(<TestApp at={chartPageAt('price')}/>);

    expect(await chartPage.storyHeading(chartPartListings.price.description)).toBeInTheDocument();
    await waitFor(() => expect(described()).toBe(chartPartListings.price.description));
  });

  test('should describe the candles chart’s page with the story its tutorial tells', async () => {
    render(<TestApp at={chartPageAt('candles')}/>);

    expect(await chartPage.storyHeading(chartPartListings.candles.description)).toBeInTheDocument();
    await waitFor(() => expect(described()).toBe(chartPartListings.candles.description));
  });

  test('should describe the pressure chart’s page with the story its tutorial tells', async () => {
    render(<TestApp at={chartPageAt('pressure')}/>);

    expect(await chartPage.storyHeading(chartPartListings.pressure.description)).toBeInTheDocument();
    await waitFor(() => expect(described()).toBe(chartPartListings.pressure.description));
  });

  test('should describe the pie chart’s page with the story its tutorial tells', async () => {
    render(<TestApp at={chartPageAt('pie')}/>);

    expect(await chartPage.storyHeading(chartPartListings.pie.description)).toBeInTheDocument();
    await waitFor(() => expect(described()).toBe(chartPartListings.pie.description));
  });
});
