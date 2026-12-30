import {maybe} from '@ryandur/sand';
import {AICArtResponse} from '@components/museums/aic/aicSchema';
import {AllArt, Art} from '@components/museums/answers';
import {environment} from '@transport';
import {museumResponses} from './museumResponses';

// Cleveland's answer gives no page size, so its pages are counted by the size the specs ask for
const clevelandPageSize = 8;

const aicWall: AllArt = {
  pagination: {
    total: museumResponses.aic.allArt.pagination.total,
    limit: museumResponses.aic.allArt.pagination.limit,
    totalPages: museumResponses.aic.allArt.pagination.total_pages
  },
  pieces: museumResponses.aic.allArt.data.map(piece => ({
    id: String(piece.id),
    title: piece.title,
    picture: {
      src: `${environment.aicPictures}/${piece.image_id}/full/800,/0/default.jpg`,
      srcSet: [400, 800, 1200].map(width => `${environment.aicPictures}/${piece.image_id}/full/${width},/0/default.jpg ${width}w`).join(', ')
    },
    artistInfo: piece.artist_display,
    altText: piece.term_titles.join(' ')
  }))
};

const aicPieceFrom = ({data}: AICArtResponse): Art => ({
  id: String(data.id),
  title: data.title,
  picture: {
    src: `${environment.aicPictures}/${data.image_id}/full/843,/0/default.jpg`,
    srcSet: [400, 800, 1200].map(width => `${environment.aicPictures}/${data.image_id}/full/${width},/0/default.jpg ${width}w`).join(', ')
  },
  altText: maybe(data.thumbnail).mBind(thumbnail => maybe(thumbnail.alt_text)).orElse(''),
  artistInfo: data.artist_display
});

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
    artistInfo: record.creators[0].description,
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

const harvardWall: AllArt = {
  pagination: {
    total: museumResponses.harvard.allArt.info.totalrecords,
    limit: museumResponses.harvard.allArt.info.totalrecordsperquery,
    totalPages: museumResponses.harvard.allArt.info.pages
  },
  pieces: museumResponses.harvard.allArt.records.map(piece => ({
    id: String(piece.id),
    title: maybe(piece.title).orElse('Untitled'),
    picture: {src: piece.primaryimageurl},
    artistInfo: maybe(piece.people).mBind(people => maybe(people[0].displayname)).orElse(''),
    altText: maybe(piece.title).orElse('Untitled')
  }))
};

const harvardPiece: Art = {
  id: String(museumResponses.harvard.piece.id),
  title: maybe(museumResponses.harvard.piece.title).orElse('Untitled'),
  picture: {src: museumResponses.harvard.piece.primaryimageurl},
  altText: maybe(museumResponses.harvard.piece.title).orElse('Untitled'),
  artistInfo: maybe(museumResponses.harvard.piece.people).mBind(people => maybe(people[0].displayname)).orElse('')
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
  harvard: {wall: harvardWall, piece: harvardPiece},
  vam: {wall: vamWall, piece: vamPiece}
};
