import {FC} from 'react';
import {maybe} from '@ryandur/sand';
import {Paths} from '@navigation';
import {Header, Listing} from '@page';
import {useArtPiece} from '@pages/Gallery/ArtPiece/Context';
import {GalleryProviders} from '@pages/Gallery/Providers';
import {Search} from '@pages/Gallery/Search';
import {galleryListing} from '@pages/Gallery';
import {ArtGalleryPiecePage} from '../ArtGalleryPiecePage';
import {GalleryError} from '../GalleryError';
import {Art} from '@pages/Gallery/museums';

const listingOf = ({title, artistInfo}: Art): Listing => ({
  title: `${title} · ${galleryListing.title}`,
  description: maybe(artistInfo).map(artist => `${title}, by ${artist}, from the gallery’s wall.`).orElse(`${title}, from the gallery’s wall.`)
});

const PieceHeader = () => {
  const {easel} = useArtPiece();
  const {title, listed} = easel.type === 'answered'
    ? {title: easel.answer.title, listed: listingOf(easel.answer)}
    : {title: 'A piece', listed: galleryListing};
  return <Header pageName={title} listed={listed}>
    <Search className="header-settings"/>
  </Header>;
};

export const ErrorBoundary = GalleryError;

export const Room: FC = () =>
  <GalleryProviders gallery={Paths.artGallery}>
    <PieceHeader/>
    <main className="app-main field in-view"><ArtGalleryPiecePage/></main>
  </GalleryProviders>;
