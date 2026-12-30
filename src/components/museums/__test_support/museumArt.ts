import {maybe} from '@ryandur/sand';
import {AICArt, AICArtResponse} from '@components/museums/aic/aicSchema';
import {AllArt, Art} from '@components/museums/answers';
import {environment} from '@transport';
import {museumResponses} from './museumResponses';

// Cleveland's answer gives no page size, so its pages are counted by the size the specs ask for
const clevelandPageSize = 8;

const aicArtFrom = (piece: AICArt, width: number): Art => ({
  id: String(piece.id),
  title: piece.title,
  picture: {
    src: `${environment.aicPictures}/${piece.image_id}/full/${width},/0/default.jpg`,
    srcSet: [400, 800, 1200].map(candidate => `${environment.aicPictures}/${piece.image_id}/full/${candidate},/0/default.jpg ${candidate}w`).join(', ')
  },
  artistInfo: piece.artist_display,
  altText: maybe(piece.thumbnail).mBind(thumbnail => maybe(thumbnail.alt_text)).orElse(piece.term_titles.join(' '))
});

const aicWall: AllArt = {
  pagination: {
    total: museumResponses.aic.allArt.pagination.total,
    limit: museumResponses.aic.allArt.pagination.limit,
    totalPages: museumResponses.aic.allArt.pagination.total_pages
  },
  pieces: museumResponses.aic.allArt.data.map(piece => aicArtFrom(piece, 800))
};

const aicPieceFrom = ({data}: AICArtResponse): Art => aicArtFrom(data, 843);

const clevelandWall: AllArt = {
  pagination: {
    total: museumResponses.cleveland.allArt.info.total,
    limit: clevelandPageSize,
    totalPages: Math.ceil(museumResponses.cleveland.allArt.info.total / clevelandPageSize)
  },
  pieces: museumResponses.cleveland.allArt.data.map(record => ({
    id: String(record.id),
    title: record.title,
    picture: {src: record.images.web.url, srcSet: `${record.images.web.url} 630w, ${record.images.print.url} 2398w`},
    artistInfo: record.creators.map(({description}) => description).join(', '),
    altText: record.title
  }))
};

const clevelandPiece: Art = {
  id: '94979',
  title: museumResponses.cleveland.piece.data.title,
  picture: {src: museumResponses.cleveland.piece.data.images.web.url, srcSet: `${museumResponses.cleveland.piece.data.images.web.url} 600w`},
  artistInfo: museumResponses.cleveland.piece.data.tombstone,
  altText: museumResponses.cleveland.piece.data.title
};

const clevelandPrintOnly: Art = {
  id: '94980',
  title: museumResponses.cleveland.printOnly.data.title,
  picture: {src: museumResponses.cleveland.printOnly.data.images.print.url, srcSet: `${museumResponses.cleveland.printOnly.data.images.print.url} 2398w`},
  altText: museumResponses.cleveland.printOnly.data.title
};

const harvardPieceFrom = (record: typeof museumResponses.harvard.piece): Art => ({
  id: String(record.id),
  title: maybe(record.title).orElse('Untitled'),
  picture: {src: record.primaryimageurl},
  artistInfo: maybe(record.people).mBind(people => maybe(people.find(({role}) => role === 'Artist')))
    .map(({displayname}) => displayname).orElse(undefined),
  altText: maybe(record.title).orElse('Untitled')
});

const harvardWall: AllArt = {
  pagination: {
    total: museumResponses.harvard.allArt.info.totalrecords,
    limit: museumResponses.harvard.allArt.info.totalrecordsperquery,
    totalPages: museumResponses.harvard.allArt.info.pages
  },
  pieces: museumResponses.harvard.allArt.records.map(harvardPieceFrom)
};

const vamWall: AllArt = {
  pagination: {
    total: museumResponses.vam.allArt.info.record_count,
    limit: museumResponses.vam.allArt.info.page_size,
    totalPages: museumResponses.vam.allArt.info.pages
  },
  pieces: museumResponses.vam.allArt.records.map(record => ({
    id: record.systemNumber,
    title: record._primaryTitle || record.objectType,
    picture: {
      src: `${record._images._iiif_image_base_url}full/!800,800/0/default.jpg`,
      srcSet: [400, 800, 1200].map(size => `${record._images._iiif_image_base_url}full/!${size},${size}/0/default.jpg ${size}w`).join(', ')
    },
    artistInfo: record._primaryMaker.name,
    altText: record._primaryTitle || record.objectType
  }))
};

const vamPiece: Art = {
  id: museumResponses.vam.piece.record.systemNumber,
  title: museumResponses.vam.piece.record.titles[0].title,
  picture: {src: `${environment.vamPictures}/${museumResponses.vam.piece.record.images[0]}/full/!2000,2000/0/default.jpg`},
  artistInfo: museumResponses.vam.piece.record.artistMakerPerson[0].name.text,
  altText: museumResponses.vam.piece.record.titles[0].title
};

export const museumArt = {
  aic: {wall: aicWall, pieceFrom: aicPieceFrom},
  cleveland: {wall: clevelandWall, piece: clevelandPiece, printOnly: clevelandPrintOnly},
  harvard: {wall: harvardWall, piece: harvardPieceFrom(museumResponses.harvard.piece)},
  vam: {wall: vamWall, piece: vamPiece}
};
