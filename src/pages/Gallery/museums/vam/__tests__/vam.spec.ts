import {anyRequestRespondsWith, requestsAsked} from '@__test_support/server';
import {
  fromVAMArt,
  fromVAMToPiece,
  options,
  vamArtOptions,
  vamArtResponse,
  vamPieceResponse
} from '@pages/Gallery/__test_support/fixtures';
import {setupVAMAllArtResponse, setupVAMOptionsResponse} from '@pages/Gallery/__test_support';
import {collections} from '@pages/Gallery/museums';
import {Museum} from '@pages/Gallery/museum';
import {faker} from '@faker-js/faker';

const wordsAsked = () => requestsAsked(address => address.searchParams.get('q'));

const wallOf = (work: {_primaryTitle: string; objectType?: string}) =>
  JSON.stringify({...vamArtResponse, records: [{...vamArtResponse.records[0], ...work}]});

const pieceOf = (work: {titles: {title: string}[]; objectType: string}) =>
  JSON.stringify({record: {...vamPieceResponse.record, ...work}});

describe('art from VAM', () => {
  describe('a page of works', () => {
    test('turns a VAM page of works into art', async () => {
      anyRequestRespondsWith(JSON.stringify(vamArtResponse));

      const actual = await collections.pageOfWorks({page: 1, size: 8, museum: Museum.VAM}).orNull();

      expect(actual).toEqual(fromVAMArt);
    });

    test('names no artist on a work VAM credits to no maker', async () => {
      anyRequestRespondsWith(JSON.stringify({
        ...vamArtResponse,
        records: vamArtResponse.records.map(({_primaryMaker: _, ...record}) => record)
      }));

      const actual = await collections.pageOfWorks({page: 1, size: 8, museum: Museum.VAM}).orNull();

      expect(actual?.pieces).toHaveLength(vamArtResponse.records.length);
      expect(actual?.pieces.filter(piece => 'artistInfo' in piece)).toEqual([]);
    });

    // api.vam.ac.uk/v2/objects/search?page=1246&page_size=8&images_exist=true, read 2026-12-27: record O487121
    test('gives every work of a page where one has a maker with no name', async () => {
      const [first, ...others] = vamArtResponse.records;
      anyRequestRespondsWith(JSON.stringify({...vamArtResponse, records: [{...first, _primaryMaker: {}}, ...others]}));

      const actual = await collections.pageOfWorks({page: 1, size: 8, museum: Museum.VAM}).orNull();

      const [{artistInfo: _, ...firstWithNoArtist}, ...otherPieces] = fromVAMArt.pieces;
      expect(actual?.pieces).toEqual([firstWithNoArtist, ...otherPieces]);
    });

    // api.vam.ac.uk/v2/objects/search?q=rose&page_size=5, read 2026-12-27: record O380306
    test('gives every work of a page where one has empty images', async () => {
      const [first, ...others] = vamArtResponse.records;
      anyRequestRespondsWith(JSON.stringify({...vamArtResponse, records: [{...first, _images: {}}, ...others]}));

      const actual = await collections.pageOfWorks({page: 1, size: 8, museum: Museum.VAM}).orNull();

      const [{picture: _, ...firstWithNoPicture}, ...otherPieces] = fromVAMArt.pieces;
      expect(actual?.pieces).toEqual([firstWithNoPicture, ...otherPieces]);
    });

    // api.vam.ac.uk/v2/objects/search?page=1246&page_size=8&images_exist=true, read 2026-12-27: record O487121
    test('names a work with no title by what it is', async () => {
      anyRequestRespondsWith(wallOf({_primaryTitle: '', objectType: 'Tea caddy'}));

      const actual = await collections.pageOfWorks({page: 1, size: 8, museum: Museum.VAM}).orNull();

      expect(actual?.pieces[0]).toMatchObject({title: 'Tea caddy', altText: 'Tea caddy'});
    });

    // api.vam.ac.uk/v2/objects/search?q=Hamlet&page_size=100, read 2026-12-27: record O1262727
    test('names a work without the tags VAM sets its title in', async () => {
      anyRequestRespondsWith(wallOf({_primaryTitle: 'Mr Kemble in <i>Hamlet<i>'}));

      const actual = await collections.pageOfWorks({page: 1, size: 8, museum: Museum.VAM}).orNull();

      expect(actual?.pieces[0]).toMatchObject({title: 'Mr Kemble in Hamlet', altText: 'Mr Kemble in Hamlet'});
    });

    // api.vam.ac.uk/v2/objects/search?q=bergère+armchair&page_size=100, read 2026-12-27: record O129651
    test('names a work without the tags VAM sets what it is in', async () => {
      anyRequestRespondsWith(wallOf({_primaryTitle: '', objectType: 'Armchair (<i>bergère</i>)'}));

      const actual = await collections.pageOfWorks({page: 1, size: 8, museum: Museum.VAM}).orNull();

      expect(actual?.pieces[0]).toMatchObject({title: 'Armchair (bergère)', altText: 'Armchair (bergère)'});
    });

    test('keeps a title that is only a less-than sign', async () => {
      anyRequestRespondsWith(wallOf({_primaryTitle: '<', objectType: 'Print'}));

      const actual = await collections.pageOfWorks({page: 1, size: 8, museum: Museum.VAM}).orNull();

      expect(actual?.pieces[0]).toMatchObject({title: '<', altText: '<'});
    });

    test('asks VAM for the works matching a search term', async () => {
      setupVAMAllArtResponse(vamArtResponse, {limit: 8, page: 1, search: 'rad'});

      const actual = await collections.pageOfWorks({page: 1, size: 8, search: 'rad', museum: Museum.VAM}).orNull();

      expect(actual).toEqual(fromVAMArt);
    });

    test('asks VAM for the works matching a search that holds an ampersand', async () => {
      setupVAMAllArtResponse(vamArtResponse, {limit: 8, page: 1, search: 'rock & roll'});

      const actual = await collections.pageOfWorks({page: 1, size: 8, search: 'rock & roll', museum: Museum.VAM}).orNull();

      expect(actual).toEqual(fromVAMArt);
    });

    // api.vam.ac.uk/v2/objects/search?q="Charles+Kemble+as+Romeo"&page=2&images_exist=true, read 2026-12-27
    test('asks VAM once for a page past the end of the works found', async () => {
      const asked = wordsAsked();
      anyRequestRespondsWith(JSON.stringify({info: {record_count: 7, pages: 0, page_size: 8}, records: []}));

      await collections.pageOfWorks({page: 3, size: 8, search: 'romeo', museum: Museum.VAM}).orNull();

      expect(asked).toEqual(['romeo']);
    });
  });

  // api.vam.ac.uk/v2/objects/search?q=Charles+Kemble+as+Romeo&images_exist=true counts 0 works, and 7 with the words in
  // quotation marks, read 2026-12-27
  describe('a search VAM counts no works for', () => {
    const words = 'Charles Kemble as Romeo';
    const inQuotes = `"${words}"`;
    const noWorks = {info: {record_count: 0, pages: 0, page_size: 8}, records: []};

    test('gives the works it finds with the words in quotation marks', async () => {
      setupVAMAllArtResponse(noWorks, {limit: 8, page: 1, search: words});
      setupVAMAllArtResponse(vamArtResponse, {limit: 8, page: 1, search: inQuotes});

      const actual = await collections.pageOfWorks({page: 1, size: 8, search: words, museum: Museum.VAM}).orNull();

      expect(actual).toEqual(fromVAMArt);
    });

    test('gives the second page of the works it finds in quotation marks', async () => {
      setupVAMAllArtResponse(noWorks, {limit: 8, page: 2, search: words});
      setupVAMAllArtResponse(vamArtResponse, {limit: 8, page: 2, search: inQuotes});

      const actual = await collections.pageOfWorks({page: 2, size: 8, search: words, museum: Museum.VAM}).orNull();

      expect(actual).toEqual(fromVAMArt);
    });

    test('says there are none when it finds none in quotation marks either', async () => {
      setupVAMAllArtResponse(noWorks, {limit: 8, page: 1, search: words});
      setupVAMAllArtResponse(noWorks, {limit: 8, page: 1, search: inQuotes});

      const actual = await collections.pageOfWorks({page: 1, size: 8, search: words, museum: Museum.VAM}).orNull();

      expect(actual).toEqual({pagination: {total: 0, limit: 8, totalPages: 0}, pieces: []});
    });

    test('is asked for once when it holds only a space', async () => {
      const asked = wordsAsked();
      anyRequestRespondsWith(JSON.stringify(noWorks));

      await collections.pageOfWorks({page: 1, size: 8, search: ' ', museum: Museum.VAM}).orNull();

      expect(asked).toEqual([' ']);
    });

    test('says there are none when VAM refuses the words in quotation marks', async () => {
      setupVAMAllArtResponse(noWorks, {limit: 8, page: 1, search: words});

      const actual = await collections.pageOfWorks({page: 1, size: 8, search: words, museum: Museum.VAM}).orNull();

      expect(actual).toEqual({pagination: {total: 0, limit: 8, totalPages: 0}, pieces: []});
    });

    test('fails when VAM refuses the words as the reader typed them', async () => {
      setupVAMAllArtResponse(vamArtResponse, {limit: 8, page: 1, search: inQuotes});

      const actual = await collections.pageOfWorks({page: 1, size: 8, search: words, museum: Museum.VAM}).value;

      expect(actual.isSuccess).toBe(false);
    });

    test('is asked for once when the reader typed a quotation mark', async () => {
      const asked = wordsAsked();
      anyRequestRespondsWith(JSON.stringify(noWorks));

      await collections.pageOfWorks({page: 1, size: 8, search: inQuotes, museum: Museum.VAM}).orNull();

      expect(asked).toEqual([inQuotes]);
    });
  });

  describe('one piece', () => {
    test('turns a VAM piece into art', async () => {
      anyRequestRespondsWith(JSON.stringify(vamPieceResponse));

      const actual = await collections.work({id: fromVAMToPiece.id, museum: Museum.VAM}).orNull();

      expect(actual).toEqual(fromVAMToPiece);
    });

    // api.vam.ac.uk/v2/museumobject/O1262727, read 2026-12-27
    test('names a piece without the tags VAM sets its title in', async () => {
      anyRequestRespondsWith(pieceOf({titles: [{title: 'Mr Kemble in <i>Hamlet<i>'}], objectType: 'Print'}));

      const actual = await collections.work({id: fromVAMToPiece.id, museum: Museum.VAM}).orNull();

      expect(actual).toMatchObject({title: 'Mr Kemble in Hamlet', altText: 'Mr Kemble in Hamlet'});
    });

    // api.vam.ac.uk/v2/museumobject/O487121, read 2026-12-27
    test('names a piece with no title by what it is', async () => {
      anyRequestRespondsWith(pieceOf({titles: [], objectType: 'Tea caddy'}));

      const actual = await collections.work({id: fromVAMToPiece.id, museum: Museum.VAM}).orNull();

      expect(actual).toMatchObject({title: 'Tea caddy', altText: 'Tea caddy'});
    });

    test('names a piece Untitled when VAM says neither its title nor what it is', async () => {
      anyRequestRespondsWith(pieceOf({titles: [], objectType: ''}));

      const actual = await collections.work({id: fromVAMToPiece.id, museum: Museum.VAM}).orNull();

      expect(actual).toMatchObject({title: 'Untitled', altText: 'Untitled'});
    });

    test('names no artist when VAM credits no maker', async () => {
      anyRequestRespondsWith(JSON.stringify({record: {...vamPieceResponse.record, artistMakerPerson: []}}));

      const actual = await collections.work({id: fromVAMToPiece.id, museum: Museum.VAM}).orNull();

      expect(actual).not.toHaveProperty('artistInfo');
    });
  });

  describe('suggestions', () => {
    const search = faker.lorem.word();

    test("reads the suggestions out of VAM's answer", async () => {
      anyRequestRespondsWith(JSON.stringify(vamArtOptions));

      const actual = await collections.suggestions({search, count: options.length, museum: Museum.VAM}).orNull();

      expect(actual).toEqual(options);
    });

    // api.vam.ac.uk/v2/objects/search?page=1246&page_size=8&images_exist=true, read 2026-12-27: record O487121
    test('gives every suggestion when one match has a maker with no name', async () => {
      const [first, ...others] = vamArtOptions.records;
      anyRequestRespondsWith(JSON.stringify({...vamArtOptions, records: [{...first, _primaryMaker: {}}, ...others]}));

      const actual = await collections.suggestions({search, count: options.length, museum: Museum.VAM}).orNull();

      expect(actual).toEqual(options);
    });

    test('asks VAM for suggestions among the works with pictures', async () => {
      setupVAMOptionsResponse(vamArtOptions, {search, count: options.length});

      const actual = await collections.suggestions({search, count: options.length, museum: Museum.VAM}).orNull();

      expect(actual).toEqual(options);
    });

    // api.vam.ac.uk/v2/objects/search?q=rose&page_size=5&images_exist=true, read 2026-12-27: record O139667
    test('leaves out a match with no title', async () => {
      const [first, ...others] = vamArtOptions.records;
      anyRequestRespondsWith(JSON.stringify({...vamArtOptions, records: [{...first, _primaryTitle: ''}, ...others]}));

      const actual = await collections.suggestions({search, count: options.length, museum: Museum.VAM}).orNull();

      expect(actual).toEqual(options.slice(1));
    });

    // api.vam.ac.uk/v2/museumobject/O1775568, read 2026-12-27
    test('suggests a title without the space VAM leaves at its ends', async () => {
      const [first] = vamArtOptions.records;
      anyRequestRespondsWith(JSON.stringify({...vamArtOptions, records: [{...first, _primaryTitle: '\tLeeds'}]}));

      const actual = await collections.suggestions({search, count: options.length, museum: Museum.VAM}).orNull();

      expect(actual).toEqual(['Leeds']);
    });

    // api.vam.ac.uk/v2/objects/search?q=Hamlet&page_size=100, read 2026-12-27: record O1262727
    test('suggests a title without the tags VAM sets it in', async () => {
      const [first] = vamArtOptions.records;
      anyRequestRespondsWith(JSON.stringify({...vamArtOptions, records: [{...first, _primaryTitle: 'Mr Kemble in <i>Hamlet<i>'}]}));

      const actual = await collections.suggestions({search, count: options.length, museum: Museum.VAM}).orNull();

      expect(actual).toEqual(['Mr Kemble in Hamlet']);
    });
  });
});
