import {TestApp} from '@__test_support/TestApp';
import {allRequests} from '@__test_support/allRequests';
import {requestLog} from '@__test_support/requestLog';
import {render, waitFor} from '@testing-library/react';
import {environment, HTTPError} from '@transport';
import {Paths} from '@navigation';
import {Museum} from '@components/museums/museum';
import {museumResponses, museumArt, standInMuseums} from '@components/museums/__test_support';
import {artPiece} from '@pages/Gallery/ArtPiece/__test_support';
import {search} from '@pages/Gallery/settings/Search/__test_support';
import {appAddress} from '@__test_support/appAddress';

describe('viewing a piece', () => {
  const pieceResponse = museumResponses.aic.piece;

  test('shows a loading sign and a placeholder title until the piece arrives', async () => {
    const pieceArrives = standInMuseums.aic.holdsPiece(pieceResponse, pieceResponse.data.id);

    render(<TestApp at={`${Paths.artGallery}${pieceResponse.data.id}?gallery-tab=${Museum.AIC}`}/>);

    expect(await artPiece.loadingAppears()).toBeInTheDocument();
    expect(artPiece.title()).toHaveTextContent('A piece');

    pieceArrives();

    await waitFor(() => expect(artPiece.loadingIfAny()).not.toBeInTheDocument());
    expect(artPiece.artist(pieceResponse.data.artist_display)).toBeInTheDocument();
    expect(artPiece.title()).toHaveTextContent(pieceResponse.data.title);
  });

  test('the header’s search, sent as the address holds it, goes to the gallery’s results for it', async () => {
    standInMuseums.aic.answersPiece(pieceResponse, pieceResponse.data.id);
    render(<TestApp at={`${Paths.artGallery}${pieceResponse.data.id}?gallery-tab=${Museum.AIC}&gallery-search=cats`}/>);
    await waitFor(() => expect(artPiece.title()).toHaveTextContent(pieceResponse.data.title));

    await search.bar.submit();

    await waitFor(() => expect(appAddress.path()).toHaveTextContent(new RegExp(`^${Paths.artGallery}$`)));
  });

  test('a reset of the header’s search over words never sent keeps the page the reader came from', async () => {
    standInMuseums.aic.answersPiece(pieceResponse, pieceResponse.data.id);
    const piece = `${Paths.artGallery}${pieceResponse.data.id}?gallery-tab=${Museum.AIC}&gallery-page=40`;
    render(<TestApp cameFrom={Paths.home} at={piece}/>);
    await search.bar.type('lil');

    await search.bar.reset();

    await appAddress.back();
    await waitFor(() => expect(appAddress.path()).toHaveTextContent(/^\/$/));
    await appAddress.forward();
    await waitFor(() => expect(appAddress.shown()).toBe(piece));
  });

  test('Enter in the header’s search with nothing to clear keeps the reader on the piece', async () => {
    const piece = `${Paths.artGallery}${pieceResponse.data.id}`;
    standInMuseums.aic.answersPiece(pieceResponse, pieceResponse.data.id);
    render(<TestApp cameFrom={Paths.home} at={`${piece}?gallery-tab=${Museum.AIC}&gallery-page=40`}/>);
    await waitFor(() => expect(artPiece.title()).toHaveTextContent(pieceResponse.data.title));
    await search.bar.sendWithEnter();

    await appAddress.back();

    await waitFor(() => expect(appAddress.path()).toHaveTextContent(/^\/$/));
    await appAddress.forward();
    await waitFor(() => expect(appAddress.shown()).toBe(`${piece}?gallery-tab=${Museum.AIC}&gallery-page=40`));
  });

  test('a piece opened with no museum in its address is shown from the Art Institute', async () => {
    standInMuseums.aic.answersPiece(pieceResponse, pieceResponse.data.id);

    render(<TestApp at={`${Paths.artGallery}${pieceResponse.data.id}`}/>);

    expect(await artPiece.artistAppears(pieceResponse.data.artist_display)).toBeInTheDocument();
  });

  test('a piece opened from another museum is never asked of the Art Institute', async () => {
    const asked = requestLog.asked(({href}) => href.startsWith(environment.aicDomain) ? href : null);
    allRequests.answerWith(JSON.stringify(museumResponses.vam.piece));

    render(<TestApp at={`${Paths.artGallery}${museumArt.vam.piece.id}?gallery-tab=${Museum.VAM}`}/>);

    await waitFor(() => expect(artPiece.title()).toHaveTextContent(museumArt.vam.piece.title));
    expect(asked).toEqual([]);
  });

  test('a piece saved with the old name for its museum opens from that museum, and reads with the new name', async () => {
    allRequests.answerWith(JSON.stringify(museumResponses.vam.piece));
    render(<TestApp at={`${Paths.artGallery}${museumArt.vam.piece.id}?tab=${Museum.VAM}&search=cats`}/>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(new RegExp(`^\\?gallery-tab=${Museum.VAM}&gallery-search=cats$`)));
    await waitFor(() => expect(artPiece.title()).toHaveTextContent(museumArt.vam.piece.title));
  });

  test('a piece opened with a museum the gallery does not know is shown from the Art Institute', async () => {
    standInMuseums.aic.answersPiece(pieceResponse, pieceResponse.data.id);

    render(<TestApp at={`${Paths.artGallery}${pieceResponse.data.id}?gallery-tab=louvre`}/>);

    expect(await artPiece.artistAppears(pieceResponse.data.artist_display)).toBeInTheDocument();
  });

  test('says the artist is unknown when the museum names none', async () => {
    allRequests.answerWith(JSON.stringify({...museumResponses.harvard.piece, people: []}));

    render(<TestApp at={`${Paths.artGallery}${museumArt.harvard.piece.id}?gallery-tab=${Museum.HARVARD}`}/>);

    expect(await artPiece.artistAppears('Unknown')).toBeInTheDocument();
  });

  test('the picture on a piece’s own page is no link', async () => {
    allRequests.answerWith(JSON.stringify(museumResponses.harvard.piece));

    render(<TestApp at={`${Paths.artGallery}${museumArt.harvard.piece.id}?gallery-tab=${Museum.HARVARD}`}/>);

    await waitFor(() => expect(artPiece.picture(museumArt.harvard.piece.altText)).toBeInTheDocument());
    expect(artPiece.linkOnEaselIfAny()).not.toBeInTheDocument();
  });

  test('shows nothing but an error and says the museum is having trouble', async () => {
    allRequests.answerWith(HTTPError.SERVER_ERROR, 500);
    render(<TestApp at={`${Paths.artGallery}1234?gallery-tab=${Museum.AIC}`}/>);

    expect(await artPiece.refusalAppears()).toBeInTheDocument();
    expect(artPiece.easelIfAny()).not.toBeInTheDocument();
    expect(artPiece.loadingIfAny()).not.toBeInTheDocument();
    expect(artPiece.troubleSaid('the museum is having trouble')).toBeInTheDocument();
    expect(artPiece.title()).toHaveTextContent('A piece');
  });
});
