import {anyRequestRespondsWith} from '@__test_support/server';
import {
  fromVAMArt,
  fromVAMToPiece,
  options,
  vamArtOptions,
  vamArtResponse,
  vamPieceResponse
} from '@pages/Gallery/__test_support/fixtures';
import {setupVAMAllArtResponse, setupVAMOptionsResponse} from '@pages/Gallery/__test_support';
import {art} from '@pages/Gallery/museums';
import {Source} from '@pages/Gallery/source';
import {faker} from '@faker-js/faker';

const wallOf = (work: {_primaryTitle: string; objectType?: string}) =>
  JSON.stringify({...vamArtResponse, records: [{...vamArtResponse.records[0], ...work}]});

const pieceOf = (work: {titles: {title: string}[]; objectType: string}) =>
  JSON.stringify({record: {...vamPieceResponse.record, ...work}});

describe('VAM as a source of art', () => {
  describe('a page of works', () => {
    test('turns a VAM page of works into art', async () => {
      anyRequestRespondsWith(JSON.stringify(vamArtResponse));

      const actual = await art.getAll({page: 1, size: 8, source: Source.VAM}).orNull();

      expect(actual).toEqual(fromVAMArt);
    });

    test('names no artist on a work VAM credits to no maker', async () => {
      anyRequestRespondsWith(JSON.stringify({
        ...vamArtResponse,
        records: vamArtResponse.records.map(({_primaryMaker: _, ...record}) => record)
      }));

      const actual = await art.getAll({page: 1, size: 8, source: Source.VAM}).orNull();

      expect(actual?.pieces).toHaveLength(vamArtResponse.records.length);
      expect(actual?.pieces.filter(piece => 'artistInfo' in piece)).toEqual([]);
    });

    // api.vam.ac.uk/v2/objects/search?page=1246&page_size=8&images_exist=true, read 2026-12-27: record O487121
    test('gives every work of a page where one has a maker with no name', async () => {
      const [first, ...others] = vamArtResponse.records;
      anyRequestRespondsWith(JSON.stringify({...vamArtResponse, records: [{...first, _primaryMaker: {}}, ...others]}));

      const actual = await art.getAll({page: 1, size: 8, source: Source.VAM}).orNull();

      const [{artistInfo: _, ...firstWithNoArtist}, ...otherPieces] = fromVAMArt.pieces;
      expect(actual?.pieces).toEqual([firstWithNoArtist, ...otherPieces]);
    });

    // api.vam.ac.uk/v2/objects/search?q=rose&page_size=5, read 2026-12-27: record O380306
    test('gives every work of a page where one has empty images', async () => {
      const [first, ...others] = vamArtResponse.records;
      anyRequestRespondsWith(JSON.stringify({...vamArtResponse, records: [{...first, _images: {}}, ...others]}));

      const actual = await art.getAll({page: 1, size: 8, source: Source.VAM}).orNull();

      const [{picture: _, ...firstWithNoPicture}, ...otherPieces] = fromVAMArt.pieces;
      expect(actual?.pieces).toEqual([firstWithNoPicture, ...otherPieces]);
    });

    // api.vam.ac.uk/v2/objects/search?page=1246&page_size=8&images_exist=true, read 2026-12-27: record O487121
    test('names a work with no title by what it is', async () => {
      anyRequestRespondsWith(wallOf({_primaryTitle: '', objectType: 'Tea caddy'}));

      const actual = await art.getAll({page: 1, size: 8, source: Source.VAM}).orNull();

      expect(actual?.pieces[0]).toMatchObject({title: 'Tea caddy', altText: 'Tea caddy'});
    });

    // api.vam.ac.uk/v2/objects/search?q=Hamlet&page_size=100, read 2026-12-27: record O1262727
    test('names a work without the tags VAM sets its title in', async () => {
      anyRequestRespondsWith(wallOf({_primaryTitle: 'Mr Kemble in <i>Hamlet<i>'}));

      const actual = await art.getAll({page: 1, size: 8, source: Source.VAM}).orNull();

      expect(actual?.pieces[0]).toMatchObject({title: 'Mr Kemble in Hamlet', altText: 'Mr Kemble in Hamlet'});
    });

    // api.vam.ac.uk/v2/objects/search?q=bergère+armchair&page_size=100, read 2026-12-27: record O129651
    test('names a work without the tags VAM sets what it is in', async () => {
      anyRequestRespondsWith(wallOf({_primaryTitle: '', objectType: 'Armchair (<i>bergère</i>)'}));

      const actual = await art.getAll({page: 1, size: 8, source: Source.VAM}).orNull();

      expect(actual?.pieces[0]).toMatchObject({title: 'Armchair (bergère)', altText: 'Armchair (bergère)'});
    });

    test('keeps a title that is only a less-than sign', async () => {
      anyRequestRespondsWith(wallOf({_primaryTitle: '<', objectType: 'Print'}));

      const actual = await art.getAll({page: 1, size: 8, source: Source.VAM}).orNull();

      expect(actual?.pieces[0]).toMatchObject({title: '<', altText: '<'});
    });

    test('asks VAM for the works matching a search term', async () => {
      setupVAMAllArtResponse(vamArtResponse, {limit: 8, page: 1, search: 'rad'});

      const actual = await art.getAll({page: 1, size: 8, search: 'rad', source: Source.VAM}).orNull();

      expect(actual).toEqual(fromVAMArt);
    });

    test('asks VAM for the works matching a search that holds an ampersand', async () => {
      setupVAMAllArtResponse(vamArtResponse, {limit: 8, page: 1, search: 'rock & roll'});

      const actual = await art.getAll({page: 1, size: 8, search: 'rock & roll', source: Source.VAM}).orNull();

      expect(actual).toEqual(fromVAMArt);
    });
  });

  describe('one piece', () => {
    test('turns a VAM piece into art', async () => {
      anyRequestRespondsWith(JSON.stringify(vamPieceResponse));

      const actual = await art.get({id: fromVAMToPiece.id, source: Source.VAM}).orNull();

      expect(actual).toEqual(fromVAMToPiece);
    });

    // api.vam.ac.uk/v2/museumobject/O1262727, read 2026-12-27
    test('names a piece without the tags VAM sets its title in', async () => {
      anyRequestRespondsWith(pieceOf({titles: [{title: 'Mr Kemble in <i>Hamlet<i>'}], objectType: 'Print'}));

      const actual = await art.get({id: fromVAMToPiece.id, source: Source.VAM}).orNull();

      expect(actual).toMatchObject({title: 'Mr Kemble in Hamlet', altText: 'Mr Kemble in Hamlet'});
    });

    // api.vam.ac.uk/v2/museumobject/O487121, read 2026-12-27
    test('names a piece with no title by what it is', async () => {
      anyRequestRespondsWith(pieceOf({titles: [], objectType: 'Tea caddy'}));

      const actual = await art.get({id: fromVAMToPiece.id, source: Source.VAM}).orNull();

      expect(actual).toMatchObject({title: 'Tea caddy', altText: 'Tea caddy'});
    });

    test('names a piece Untitled when VAM says neither its title nor what it is', async () => {
      anyRequestRespondsWith(pieceOf({titles: [], objectType: ''}));

      const actual = await art.get({id: fromVAMToPiece.id, source: Source.VAM}).orNull();

      expect(actual).toMatchObject({title: 'Untitled', altText: 'Untitled'});
    });

    test('names no artist when VAM credits no maker', async () => {
      anyRequestRespondsWith(JSON.stringify({record: {...vamPieceResponse.record, artistMakerPerson: []}}));

      const actual = await art.get({id: fromVAMToPiece.id, source: Source.VAM}).orNull();

      expect(actual).not.toHaveProperty('artistInfo');
    });
  });

  describe('suggestions', () => {
    const search = faker.lorem.word();

    test("reads the suggestions out of VAM's answer", async () => {
      anyRequestRespondsWith(JSON.stringify(vamArtOptions));

      const actual = await art.search({search, source: Source.VAM}).orNull();

      expect(actual).toEqual(options);
    });

    // api.vam.ac.uk/v2/objects/search?page=1246&page_size=8&images_exist=true, read 2026-12-27: record O487121
    test('gives every suggestion when one match has a maker with no name', async () => {
      const [first, ...others] = vamArtOptions.records;
      anyRequestRespondsWith(JSON.stringify({...vamArtOptions, records: [{...first, _primaryMaker: {}}, ...others]}));

      const actual = await art.search({search, source: Source.VAM}).orNull();

      expect(actual).toEqual(options);
    });

    test('asks VAM for suggestions among the works with pictures', async () => {
      setupVAMOptionsResponse(vamArtOptions, search);

      const actual = await art.search({search, source: Source.VAM}).orNull();

      expect(actual).toEqual(options);
    });

    // api.vam.ac.uk/v2/objects/search?q=rose&page_size=5&images_exist=true, read 2026-12-27: record O139667
    test('leaves out a match with no title', async () => {
      const [first, ...others] = vamArtOptions.records;
      anyRequestRespondsWith(JSON.stringify({...vamArtOptions, records: [{...first, _primaryTitle: ''}, ...others]}));

      const actual = await art.search({search, source: Source.VAM}).orNull();

      expect(actual).toEqual(options.slice(1));
    });

    // api.vam.ac.uk/v2/museumobject/O1775568, read 2026-12-27
    test('suggests a title without the space VAM leaves at its ends', async () => {
      const [first] = vamArtOptions.records;
      anyRequestRespondsWith(JSON.stringify({...vamArtOptions, records: [{...first, _primaryTitle: '\tLeeds'}]}));

      const actual = await art.search({search, source: Source.VAM}).orNull();

      expect(actual).toEqual(['Leeds']);
    });

    // api.vam.ac.uk/v2/objects/search?q=Hamlet&page_size=100, read 2026-12-27: record O1262727
    test('suggests a title without the tags VAM sets it in', async () => {
      const [first] = vamArtOptions.records;
      anyRequestRespondsWith(JSON.stringify({...vamArtOptions, records: [{...first, _primaryTitle: 'Mr Kemble in <i>Hamlet<i>'}]}));

      const actual = await art.search({search, source: Source.VAM}).orNull();

      expect(actual).toEqual(['Mr Kemble in Hamlet']);
    });
  });
});
