import {AICArt} from '@components/museums/aic/aicSchema';
import {AllArt, Art} from '@components/museums/answers';
import {museumPictures} from './museumPictures';
import {museumResponses} from './museumResponses';

type AICFields = Pick<Art, 'id' | 'picture' | 'altText'>;

const aicArtFrom = (piece: AICArt, {id, picture, altText}: AICFields): Art => ({
  id,
  title: piece.title,
  picture,
  artistInfo: piece.artist_display,
  altText
});

const aicFields: readonly AICFields[] = [
  {id: '0', picture: museumPictures.aic.wall[0], altText: 'A crowded park by a river'},
  {id: '1', picture: museumPictures.aic.wall[1], altText: 'graphite pastel'},
  {id: '2', picture: museumPictures.aic.wall[2], altText: 'A bowl of oranges'},
  {id: '3', picture: museumPictures.aic.wall[3], altText: 'woodblock print'},
  {id: '4', picture: museumPictures.aic.wall[4], altText: 'Two dancers at a mirror'},
  {id: '5', picture: museumPictures.aic.wall[5], altText: 'bronze horse'},
  {id: '6', picture: museumPictures.aic.wall[6], altText: 'Snow on a stone bridge'},
  {id: '7', picture: museumPictures.aic.wall[7], altText: 'photograph street night'}
];

const aicWall: AllArt = {
  pagination: {
    total: museumResponses.aic.allArt.pagination.total,
    limit: museumResponses.aic.allArt.pagination.limit,
    totalPages: museumResponses.aic.allArt.pagination.total_pages
  },
  pieces: museumResponses.aic.allArt.data.map((piece, index) => aicArtFrom(piece, aicFields[index]))
};

const aicPiece = aicArtFrom(
  museumResponses.aic.piece.data, {id: '27992', picture: museumPictures.aic.piece, altText: 'A lighthouse in fog'}
);

const clevelandFields: readonly Pick<Art, 'id' | 'artistInfo'>[] = [
  {id: '1000', artistInfo: 'Ana Duarte, Bo Lindqvist'},
  {id: '1001', artistInfo: 'Chidi Eze'},
  {id: '1002', artistInfo: 'Dina Farouk'},
  {id: '1003', artistInfo: 'Emil Novak'},
  {id: '1004', artistInfo: 'Fumiko Abe'},
  {id: '1005', artistInfo: 'Gita Rao'},
  {id: '1006', artistInfo: 'Hugo Martin'},
  {id: '1007', artistInfo: 'Ines Costa'}
];

const clevelandWall: AllArt = {
  pagination: {total: 82, limit: 8, totalPages: 11},
  pieces: museumResponses.cleveland.allArt.data.map((record, index) => ({
    id: clevelandFields[index].id,
    title: record.title,
    picture: museumPictures.cleveland.wall[index],
    artistInfo: clevelandFields[index].artistInfo,
    altText: record.title
  }))
};

const clevelandPiece: Art = {
  id: '94979',
  title: museumResponses.cleveland.piece.data.title,
  picture: museumPictures.cleveland.piece,
  artistInfo: museumResponses.cleveland.piece.data.tombstone,
  altText: museumResponses.cleveland.piece.data.title
};

const clevelandPrintOnly: Art = {
  id: '94980',
  title: museumResponses.cleveland.printOnly.data.title,
  picture: museumPictures.cleveland.printOnly,
  altText: museumResponses.cleveland.printOnly.data.title
};

type HarvardFields = {readonly id: string; readonly title: string; readonly artistInfo: string};

const harvardArtFrom = (
  record: typeof museumResponses.harvard.piece, {id, title, artistInfo}: HarvardFields
): Art => ({
  id,
  title,
  picture: {src: record.primaryimageurl},
  artistInfo,
  altText: title
});

const harvardFields: readonly HarvardFields[] = [
  {id: '0', title: 'Untitled', artistInfo: 'Ana Duarte'},
  {id: '1', title: 'Boats at Rest', artistInfo: 'Bo Lindqvist'},
  {id: '2', title: 'The Orchard Wall', artistInfo: 'Chidi Eze'},
  {id: '3', title: 'Woman Reading', artistInfo: 'Dina Farouk'},
  {id: '4', title: 'Harbor at Dusk', artistInfo: 'Emil Novak'},
  {id: '5', title: 'Study of a Hand', artistInfo: 'Fumiko Abe'},
  {id: '6', title: 'Three Pears', artistInfo: 'Gita Rao'},
  {id: '7', title: 'The Long Field', artistInfo: 'Hugo Martin'}
];

const harvardWall: AllArt = {
  pagination: {
    total: museumResponses.harvard.allArt.info.totalrecords,
    limit: museumResponses.harvard.allArt.info.totalrecordsperquery,
    totalPages: museumResponses.harvard.allArt.info.pages
  },
  pieces: museumResponses.harvard.allArt.records.map((record, index) => harvardArtFrom(record, harvardFields[index]))
};

const harvardPiece = harvardArtFrom(
  museumResponses.harvard.piece, {id: '304', title: 'The Blue Door', artistInfo: 'Ines Costa'}
);

const vamTitles = [
  'Teapot', 'The Garden Gate', 'Tea Service', 'Lady with a Fan', 'Winter Coat', 'Rose Pattern', 'The Fox and the Crane', 'Sea Chart'
];

const vamWall: AllArt = {
  pagination: {
    total: museumResponses.vam.allArt.info.record_count,
    limit: museumResponses.vam.allArt.info.page_size,
    totalPages: museumResponses.vam.allArt.info.pages
  },
  pieces: museumResponses.vam.allArt.records.map((record, index) => ({
    id: record.systemNumber,
    title: vamTitles[index],
    picture: museumPictures.vam.wall[index],
    artistInfo: record._primaryMaker.name,
    altText: vamTitles[index]
  }))
};

const vamPiece: Art = {
  id: museumResponses.vam.piece.record.systemNumber,
  title: museumResponses.vam.piece.record.titles[0].title,
  picture: museumPictures.vam.piece,
  artistInfo: museumResponses.vam.piece.record.artistMakerPerson[0].name.text,
  altText: museumResponses.vam.piece.record.titles[0].title
};

export const museumArt = {
  aic: {wall: aicWall, piece: aicPiece},
  cleveland: {wall: clevelandWall, piece: clevelandPiece, printOnly: clevelandPrintOnly},
  harvard: {wall: harvardWall, piece: harvardPiece},
  vam: {wall: vamWall, piece: vamPiece}
};
