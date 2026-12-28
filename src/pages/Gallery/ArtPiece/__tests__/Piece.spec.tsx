import {TestApp} from '@__test_support/TestApp';
import {anyRequestRespondsWith} from '@__test_support/server';
import {render, waitFor} from '@testing-library/react';
import {environment, HTTPError} from '@transport';
import {Paths} from '@navigation';
import {Source} from '@pages/Gallery/source';
import {heldAICArtPieceResponse, requestsAsked, setupAICArtPieceResponse} from '@pages/Gallery/__test_support';
import {anAICPieceResponse, fromVAMToPiece, harvardPiece, harvardPieceResponse, vamPieceResponse} from '@pages/Gallery/__test_support/fixtures';
import {piecePage} from '@pages/Gallery/ArtPiece/__test_support';
import {searchPage} from '@pages/Gallery/Search/__test_support';
import {appAddress} from '@__test_support/address';

describe('viewing a piece', () => {
  const pieceResponse = anAICPieceResponse();

  test('shows a loading sign and a placeholder title until the piece arrives', async () => {
    const pieceArrives = heldAICArtPieceResponse(pieceResponse, pieceResponse.data.id);

    render(<TestApp at={`${Paths.artGallery}${pieceResponse.data.id}?gallery-tab=${Source.AIC}`}/>);

    expect(await piecePage.loadingAppears()).toBeInTheDocument();
    expect(piecePage.title()).toHaveTextContent('A piece');

    pieceArrives();

    await waitFor(() => expect(piecePage.loadingIfAny()).not.toBeInTheDocument());
    expect(piecePage.artist(pieceResponse.data.artist_display)).toBeInTheDocument();
    expect(piecePage.title()).toHaveTextContent(pieceResponse.data.title);
  });

  test('the header’s search, sent as the address holds it, goes to the gallery’s results for it', async () => {
    setupAICArtPieceResponse(pieceResponse, pieceResponse.data.id);
    render(<TestApp at={`${Paths.artGallery}${pieceResponse.data.id}?gallery-tab=${Source.AIC}&gallery-search=cats`}/>);
    await waitFor(() => expect(piecePage.title()).toHaveTextContent(pieceResponse.data.title));

    await searchPage.bar.submit();

    await waitFor(() => expect(appAddress.path()).toHaveTextContent(new RegExp(`^${Paths.artGallery}$`)));
  });

  test('a reset of the header’s search over words never sent keeps the page the reader came from', async () => {
    setupAICArtPieceResponse(pieceResponse, pieceResponse.data.id);
    render(<TestApp at={`${Paths.artGallery}${pieceResponse.data.id}?gallery-tab=${Source.AIC}&gallery-page=40`}/>);
    await searchPage.bar.type('lil');

    await searchPage.bar.reset();

    expect(appAddress.search()).toHaveTextContent('gallery-page=40');
  });

  test('Enter in the header’s search with nothing to clear keeps the reader on the piece', async () => {
    const piece = `${Paths.artGallery}${pieceResponse.data.id}`;
    setupAICArtPieceResponse(pieceResponse, pieceResponse.data.id);
    render(<TestApp cameFrom={Paths.home} at={`${piece}?gallery-tab=${Source.AIC}&gallery-page=40`}/>);
    await waitFor(() => expect(piecePage.title()).toHaveTextContent(pieceResponse.data.title));
    await searchPage.bar.sendWithEnter();

    await appAddress.back();

    await waitFor(() => expect(appAddress.path()).toHaveTextContent(/^\/$/));
    await appAddress.forward();
    await waitFor(() => expect(appAddress.shown()).toBe(`${piece}?gallery-tab=${Source.AIC}&gallery-page=40`));
  });

  test('a piece opened with no museum in its address is shown from the Art Institute', async () => {
    setupAICArtPieceResponse(pieceResponse, pieceResponse.data.id);

    render(<TestApp at={`${Paths.artGallery}${pieceResponse.data.id}`}/>);

    expect(await piecePage.artistAppears(pieceResponse.data.artist_display)).toBeInTheDocument();
  });

  test('a piece opened from another museum is never asked of the Art Institute', async () => {
    const asked = requestsAsked(({href}) => href.startsWith(environment.aicDomain) ? href : null);
    anyRequestRespondsWith(JSON.stringify(vamPieceResponse));

    render(<TestApp at={`${Paths.artGallery}${fromVAMToPiece.id}?gallery-tab=${Source.VAM}`}/>);

    await waitFor(() => expect(piecePage.title()).toHaveTextContent(fromVAMToPiece.title));
    expect(asked).toEqual([]);
  });

  test('a piece saved with the old name for its museum opens from that museum, and reads with the new name', async () => {
    anyRequestRespondsWith(JSON.stringify(vamPieceResponse));
    render(<TestApp at={`${Paths.artGallery}${fromVAMToPiece.id}?tab=${Source.VAM}&search=cats`}/>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(new RegExp(`^\\?gallery-tab=${Source.VAM}&gallery-search=cats$`)));
    await waitFor(() => expect(piecePage.title()).toHaveTextContent(fromVAMToPiece.title));
  });

  test('a piece opened with a museum the gallery does not know is shown from the Art Institute', async () => {
    setupAICArtPieceResponse(pieceResponse, pieceResponse.data.id);

    render(<TestApp at={`${Paths.artGallery}${pieceResponse.data.id}?gallery-tab=louvre`}/>);

    expect(await piecePage.artistAppears(pieceResponse.data.artist_display)).toBeInTheDocument();
  });

  test('says the artist is unknown when the museum names none', async () => {
    anyRequestRespondsWith(JSON.stringify({...harvardPieceResponse, people: []}));

    render(<TestApp at={`${Paths.artGallery}${harvardPiece.id}?gallery-tab=${Source.HARVARD}`}/>);

    expect(await piecePage.artistAppears('Unknown')).toBeInTheDocument();
  });

  test('the picture on a piece’s own page is no link', async () => {
    anyRequestRespondsWith(JSON.stringify(harvardPieceResponse));

    render(<TestApp at={`${Paths.artGallery}${harvardPiece.id}?gallery-tab=${Source.HARVARD}`}/>);

    await waitFor(() => expect(piecePage.picture(harvardPiece.altText)).toBeInTheDocument());
    expect(piecePage.linkOnTheEaselIfAny()).not.toBeInTheDocument();
  });

  test('shows nothing but an error and says the museum is having trouble', async () => {
    anyRequestRespondsWith(HTTPError.SERVER_ERROR, 500);
    render(<TestApp at={`${Paths.artGallery}1234?gallery-tab=${Source.AIC}`}/>);

    expect(await piecePage.refusalAppears()).toBeInTheDocument();
    expect(piecePage.easelIfAny()).not.toBeInTheDocument();
    expect(piecePage.loadingIfAny()).not.toBeInTheDocument();
    expect(piecePage.troubleSaid('the museum is having trouble')).toBeInTheDocument();
    expect(piecePage.title()).toHaveTextContent('A piece');
  });
});
