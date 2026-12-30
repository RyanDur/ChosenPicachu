import {maybe} from '@ryandur/sand';
import {AICArtResponse} from '@components/museums/aic/aicSchema';
import {AllArt, Art} from '@components/museums/answers';
import {environment} from '@transport';
import {museumResponses} from './museumResponses';

const {aic, cleveland, harvard, vam} = museumResponses;

const aicWall: AllArt = {
  pagination: {
    total: aic.allArt.pagination.total,
    limit: aic.allArt.pagination.limit,
    totalPages: aic.allArt.pagination.total_pages
  },
  pieces: aic.allArt.data.map(piece => ({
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
    total: cleveland.allArt.info.total,
    limit: cleveland.allArt.data.length,
    totalPages: Math.ceil(cleveland.allArt.info.total / cleveland.allArt.data.length)
  },
  pieces: cleveland.allArt.data.map(record => ({
    id: String(record.id),
    title: record.title,
    picture: {src: record.images.web.url, srcSet: `${record.images.web.url} 630w, ${record.images.print.url} 2398w`},
    artistInfo: record.creators[0].description,
    altText: record.title
  }))
};

const clevelandPiece: Art = {
  id: '94979',
  title: cleveland.piece.data.title,
  picture: {src: cleveland.piece.data.images.web.url, srcSet: `${cleveland.piece.data.images.web.url} 600w`},
  artistInfo: cleveland.piece.data.tombstone,
  altText: cleveland.piece.data.title
};

const clevelandPrintOnly: Art = {
  id: '94980',
  title: cleveland.printOnly.data.title,
  picture: {src: cleveland.printOnly.data.images.print.url, srcSet: `${cleveland.printOnly.data.images.print.url} 2398w`},
  altText: cleveland.printOnly.data.title
};

const harvardWall: AllArt = {
  pagination: {
    total: harvard.allArt.info.totalrecords,
    limit: harvard.allArt.info.totalrecordsperquery,
    totalPages: harvard.allArt.info.pages
  },
  pieces: harvard.allArt.records.map(piece => ({
    id: String(piece.id),
    title: maybe(piece.title).orElse('Untitled'),
    picture: {src: piece.primaryimageurl},
    artistInfo: maybe(piece.people).mBind(people => maybe(people[0].displayname)).orElse(''),
    altText: maybe(piece.title).orElse('Untitled')
  }))
};

const harvardPiece: Art = {
  id: String(harvard.piece.id),
  title: maybe(harvard.piece.title).orElse('Untitled'),
  picture: {src: harvard.piece.primaryimageurl},
  altText: maybe(harvard.piece.title).orElse('Untitled'),
  artistInfo: maybe(harvard.piece.people).mBind(people => maybe(people[0].displayname)).orElse('')
};

const vamWall: AllArt = {
  pagination: {
    total: vam.allArt.info.record_count,
    limit: vam.allArt.info.page_size,
    totalPages: vam.allArt.info.pages
  },
  pieces: vam.allArt.records.map(record => ({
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
  id: vam.piece.record.systemNumber,
  title: vam.piece.record.titles[0].title,
  picture: {src: `${environment.vamPictures}/${vam.piece.record.images[0]}/full/!2000,2000/0/default.jpg`},
  artistInfo: vam.piece.record.artistMakerPerson[0].name.text,
  altText: vam.piece.record.titles[0].title
};

export const museumArt = {
  aic: {wall: aicWall, pieceFrom: aicPieceFrom},
  cleveland: {wall: clevelandWall, piece: clevelandPiece, printOnly: clevelandPrintOnly},
  harvard: {wall: harvardWall, piece: harvardPiece},
  vam: {wall: vamWall, piece: vamPiece}
};
