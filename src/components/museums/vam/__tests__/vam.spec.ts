import {allRequests} from '@__test_support/allRequests';
import {requestLog} from '@__test_support/requestLog';
import {museumArt, museumResponses, standInMuseums, suggestedTitles, siteCollections} from '@components/museums/__test_support';
import {Museum} from '@components/museums/museum';
import {faker} from '@faker-js/faker';

const wordsAsked = () => requestLog.asked(address => address.searchParams.get('q'));

const wallOf = (work: {_primaryTitle: string; objectType?: string}) =>
  JSON.stringify({...museumResponses.vam.allArt, records: [{...museumResponses.vam.allArt.records[0], ...work}]});

const pieceOf = (work: {titles: {title: string}[]; objectType: string}) =>
  JSON.stringify({record: {...museumResponses.vam.piece.record, ...work}});

describe('art from VAM', () => {
  describe('a page of works', () => {
    test('turns a VAM page of works into art', async () => {
      allRequests.answerWith(JSON.stringify(museumResponses.vam.allArt));

      const actual = await siteCollections.pageOfWorks({page: 1, size: 8, museum: Museum.VAM}).orNull();

      expect(actual).toEqual(museumArt.vam.wall);
    });

    test('names no artist on a work VAM credits to no maker', async () => {
      allRequests.answerWith(JSON.stringify({
        ...museumResponses.vam.allArt,
        records: museumResponses.vam.allArt.records.map(({_primaryMaker: _, ...record}) => record)
      }));

      const actual = await siteCollections.pageOfWorks({page: 1, size: 8, museum: Museum.VAM}).orNull();

      expect(actual?.pieces).toHaveLength(museumResponses.vam.allArt.records.length);
      expect(actual?.pieces.filter(piece => 'artistInfo' in piece)).toEqual([]);
    });

    // api.vam.ac.uk/v2/objects/search?page=1246&page_size=8&images_exist=true, read 2026-12-27: record O487121
    test('gives every work of a page where one has a maker with no name', async () => {
      const [first, ...others] = museumResponses.vam.allArt.records;
      allRequests.answerWith(JSON.stringify({
        ...museumResponses.vam.allArt,
        records: [{...first, _primaryMaker: {}}, ...others]
      }));

      const actual = await siteCollections.pageOfWorks({page: 1, size: 8, museum: Museum.VAM}).orNull();

      const [{artistInfo: _, ...firstWithNoArtist}, ...otherPieces] = museumArt.vam.wall.pieces;
      expect(actual?.pieces).toEqual([firstWithNoArtist, ...otherPieces]);
    });

    // api.vam.ac.uk/v2/objects/search?q=rose&page_size=5, read 2026-12-27: record O380306
    test('gives every work of a page where one has empty images', async () => {
      const [first, ...others] = museumResponses.vam.allArt.records;
      allRequests.answerWith(JSON.stringify({
        ...museumResponses.vam.allArt,
        records: [{...first, _images: {}}, ...others]
      }));

      const actual = await siteCollections.pageOfWorks({page: 1, size: 8, museum: Museum.VAM}).orNull();

      const [{picture: _, ...firstWithNoPicture}, ...otherPieces] = museumArt.vam.wall.pieces;
      expect(actual?.pieces).toEqual([firstWithNoPicture, ...otherPieces]);
    });

    // api.vam.ac.uk/v2/objects/search?page=1246&page_size=8&images_exist=true, read 2026-12-27: record O487121
    test('names a work with no title by what it is', async () => {
      allRequests.answerWith(wallOf({_primaryTitle: '', objectType: 'Tea caddy'}));

      const actual = await siteCollections.pageOfWorks({page: 1, size: 8, museum: Museum.VAM}).orNull();

      expect(actual?.pieces[0]).toMatchObject({title: 'Tea caddy', altText: 'Tea caddy'});
    });

    // api.vam.ac.uk/v2/objects/search?q=Hamlet&page_size=100, read 2026-12-27: record O1262727
    test('names a work without the tags VAM sets its title in', async () => {
      allRequests.answerWith(wallOf({_primaryTitle: 'Mr Kemble in <i>Hamlet<i>'}));

      const actual = await siteCollections.pageOfWorks({page: 1, size: 8, museum: Museum.VAM}).orNull();

      expect(actual?.pieces[0]).toMatchObject({title: 'Mr Kemble in Hamlet', altText: 'Mr Kemble in Hamlet'});
    });

    // api.vam.ac.uk/v2/objects/search?q=bergère+armchair&page_size=100, read 2026-12-27: record O129651
    test('names a work without the tags VAM sets what it is in', async () => {
      allRequests.answerWith(wallOf({_primaryTitle: '', objectType: 'Armchair (<i>bergère</i>)'}));

      const actual = await siteCollections.pageOfWorks({page: 1, size: 8, museum: Museum.VAM}).orNull();

      expect(actual?.pieces[0]).toMatchObject({title: 'Armchair (bergère)', altText: 'Armchair (bergère)'});
    });

    test('keeps a title that is only a less-than sign', async () => {
      allRequests.answerWith(wallOf({_primaryTitle: '<', objectType: 'Print'}));

      const actual = await siteCollections.pageOfWorks({page: 1, size: 8, museum: Museum.VAM}).orNull();

      expect(actual?.pieces[0]).toMatchObject({title: '<', altText: '<'});
    });

    test('asks VAM for the works matching a search term', async () => {
      standInMuseums.vam.answersAllArt(museumResponses.vam.allArt, {limit: 8, page: 1, search: 'rad'});

      const actual = await siteCollections.pageOfWorks({page: 1, size: 8, search: 'rad', museum: Museum.VAM}).orNull();

      expect(actual).toEqual(museumArt.vam.wall);
    });

    test('asks VAM for the works matching a search that holds an ampersand', async () => {
      standInMuseums.vam.answersAllArt(museumResponses.vam.allArt, {limit: 8, page: 1, search: 'rock & roll'});

      const actual = await siteCollections.pageOfWorks({page: 1, size: 8, search: 'rock & roll', museum: Museum.VAM}).orNull();

      expect(actual).toEqual(museumArt.vam.wall);
    });

    // api.vam.ac.uk/v2/objects/search?q="Charles+Kemble+as+Romeo"&page=2&images_exist=true, read 2026-12-27
    test('asks VAM once for a page past the end of the works found', async () => {
      const asked = wordsAsked();
      allRequests.answerWith(JSON.stringify({info: {record_count: 7, pages: 0, page_size: 8}, records: []}));

      await siteCollections.pageOfWorks({page: 3, size: 8, search: 'romeo', museum: Museum.VAM}).orNull();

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
      standInMuseums.vam.answersAllArt(noWorks, {limit: 8, page: 1, search: words});
      standInMuseums.vam.answersAllArt(museumResponses.vam.allArt, {limit: 8, page: 1, search: inQuotes});

      const actual = await siteCollections.pageOfWorks({page: 1, size: 8, search: words, museum: Museum.VAM}).orNull();

      expect(actual).toEqual(museumArt.vam.wall);
    });

    test('gives the second page of the works it finds in quotation marks', async () => {
      standInMuseums.vam.answersAllArt(noWorks, {limit: 8, page: 2, search: words});
      standInMuseums.vam.answersAllArt(museumResponses.vam.allArt, {limit: 8, page: 2, search: inQuotes});

      const actual = await siteCollections.pageOfWorks({page: 2, size: 8, search: words, museum: Museum.VAM}).orNull();

      expect(actual).toEqual(museumArt.vam.wall);
    });

    test('says there are none when it finds none in quotation marks either', async () => {
      standInMuseums.vam.answersAllArt(noWorks, {limit: 8, page: 1, search: words});
      standInMuseums.vam.answersAllArt(noWorks, {limit: 8, page: 1, search: inQuotes});

      const actual = await siteCollections.pageOfWorks({page: 1, size: 8, search: words, museum: Museum.VAM}).orNull();

      expect(actual).toEqual({pagination: {total: 0, limit: 8, totalPages: 0}, pieces: []});
    });

    test('is asked for once when it holds only a space', async () => {
      const asked = wordsAsked();
      allRequests.answerWith(JSON.stringify(noWorks));

      await siteCollections.pageOfWorks({page: 1, size: 8, search: ' ', museum: Museum.VAM}).orNull();

      expect(asked).toEqual([' ']);
    });

    test('says there are none when VAM refuses the words in quotation marks', async () => {
      standInMuseums.vam.answersAllArt(noWorks, {limit: 8, page: 1, search: words});

      const actual = await siteCollections.pageOfWorks({page: 1, size: 8, search: words, museum: Museum.VAM}).orNull();

      expect(actual).toEqual({pagination: {total: 0, limit: 8, totalPages: 0}, pieces: []});
    });

    test('fails when VAM refuses the words as the reader typed them', async () => {
      standInMuseums.vam.answersAllArt(museumResponses.vam.allArt, {limit: 8, page: 1, search: inQuotes});

      const actual = await siteCollections.pageOfWorks({page: 1, size: 8, search: words, museum: Museum.VAM}).value;

      expect(actual.isSuccess).toBe(false);
    });

    test('is asked for once when the reader typed a quotation mark', async () => {
      const asked = wordsAsked();
      allRequests.answerWith(JSON.stringify(noWorks));

      await siteCollections.pageOfWorks({page: 1, size: 8, search: inQuotes, museum: Museum.VAM}).orNull();

      expect(asked).toEqual([inQuotes]);
    });
  });

  describe('one piece', () => {
    test('turns a VAM piece into art', async () => {
      allRequests.answerWith(JSON.stringify(museumResponses.vam.piece));

      const actual = await siteCollections.work({id: museumArt.vam.piece.id, museum: Museum.VAM}).orNull();

      expect(actual).toEqual(museumArt.vam.piece);
    });

    // api.vam.ac.uk/v2/museumobject/O1262727, read 2026-12-27
    test('names a piece without the tags VAM sets its title in', async () => {
      allRequests.answerWith(pieceOf({titles: [{title: 'Mr Kemble in <i>Hamlet<i>'}], objectType: 'Print'}));

      const actual = await siteCollections.work({id: museumArt.vam.piece.id, museum: Museum.VAM}).orNull();

      expect(actual).toMatchObject({title: 'Mr Kemble in Hamlet', altText: 'Mr Kemble in Hamlet'});
    });

    // api.vam.ac.uk/v2/museumobject/O487121, read 2026-12-27
    test('names a piece with no title by what it is', async () => {
      allRequests.answerWith(pieceOf({titles: [], objectType: 'Tea caddy'}));

      const actual = await siteCollections.work({id: museumArt.vam.piece.id, museum: Museum.VAM}).orNull();

      expect(actual).toMatchObject({title: 'Tea caddy', altText: 'Tea caddy'});
    });

    test('names a piece Untitled when VAM says neither its title nor what it is', async () => {
      allRequests.answerWith(pieceOf({titles: [], objectType: ''}));

      const actual = await siteCollections.work({id: museumArt.vam.piece.id, museum: Museum.VAM}).orNull();

      expect(actual).toMatchObject({title: 'Untitled', altText: 'Untitled'});
    });

    test('names no artist when VAM credits no maker', async () => {
      allRequests.answerWith(JSON.stringify({record: {...museumResponses.vam.piece.record, artistMakerPerson: []}}));

      const actual = await siteCollections.work({id: museumArt.vam.piece.id, museum: Museum.VAM}).orNull();

      expect(actual).not.toHaveProperty('artistInfo');
    });
  });

  describe('suggestions', () => {
    const search = faker.lorem.word();

    test("reads the suggestions out of VAM's answer", async () => {
      allRequests.answerWith(JSON.stringify(museumResponses.vam.suggestions));

      const actual = await siteCollections.suggestions({
        search, count: suggestedTitles.length, museum: Museum.VAM
      }).orNull();

      expect(actual).toEqual(suggestedTitles);
    });

    // api.vam.ac.uk/v2/objects/search?page=1246&page_size=8&images_exist=true, read 2026-12-27: record O487121
    test('gives every suggestion when one match has a maker with no name', async () => {
      const [first, ...others] = museumResponses.vam.suggestions.records;
      allRequests.answerWith(JSON.stringify({
        ...museumResponses.vam.suggestions,
        records: [{...first, _primaryMaker: {}}, ...others]
      }));

      const actual = await siteCollections.suggestions({
        search, count: suggestedTitles.length, museum: Museum.VAM
      }).orNull();

      expect(actual).toEqual(suggestedTitles);
    });

    test('asks VAM for suggestions among the works with pictures', async () => {
      standInMuseums.vam.answersSuggestions(
        museumResponses.vam.suggestions, {search, count: suggestedTitles.length}
      );

      const actual = await siteCollections.suggestions({
        search, count: suggestedTitles.length, museum: Museum.VAM
      }).orNull();

      expect(actual).toEqual(suggestedTitles);
    });

    // api.vam.ac.uk/v2/objects/search?q=rose&page_size=5&images_exist=true, read 2026-12-27: record O139667
    test('leaves out a match with no title', async () => {
      const [first, ...others] = museumResponses.vam.suggestions.records;
      allRequests.answerWith(JSON.stringify({...museumResponses.vam.suggestions, records: [{...first, _primaryTitle: ''}, ...others]}));

      const actual = await siteCollections.suggestions({
        search, count: suggestedTitles.length, museum: Museum.VAM
      }).orNull();

      expect(actual).toEqual(suggestedTitles.slice(1));
    });

    // api.vam.ac.uk/v2/museumobject/O1775568, read 2026-12-27
    test('suggests a title without the space VAM leaves at its ends', async () => {
      const [first] = museumResponses.vam.suggestions.records;
      allRequests.answerWith(JSON.stringify({...museumResponses.vam.suggestions, records: [{...first, _primaryTitle: '\tLeeds'}]}));

      const actual = await siteCollections.suggestions({
        search, count: suggestedTitles.length, museum: Museum.VAM
      }).orNull();

      expect(actual).toEqual(['Leeds']);
    });

    // api.vam.ac.uk/v2/objects/search?q=Hamlet&page_size=100, read 2026-12-27: record O1262727
    test('suggests a title without the tags VAM sets it in', async () => {
      const [first] = museumResponses.vam.suggestions.records;
      allRequests.answerWith(JSON.stringify({...museumResponses.vam.suggestions, records: [{...first, _primaryTitle: 'Mr Kemble in <i>Hamlet<i>'}]}));

      const actual = await siteCollections.suggestions({
        search, count: suggestedTitles.length, museum: Museum.VAM
      }).orNull();

      expect(actual).toEqual(['Mr Kemble in Hamlet']);
    });
  });
});
