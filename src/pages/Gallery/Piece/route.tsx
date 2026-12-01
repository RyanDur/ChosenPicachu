import {FC} from 'react';
import {ToRenamedChoices} from '@navigation/search-params';
import {maybe} from '@ryandur/sand';
import {Paths} from '@navigation';
import {Header, Listing, mainLook} from '@page';
import {useArtPiece} from '@pages/Gallery/ArtPiece/Context';
import {GalleryProviders} from '@pages/Gallery/Providers';
import {Search} from '@pages/Gallery/Search';
import names from '@navigation/names.json';
import {ArtGalleryPiecePage} from '../ArtGalleryPiecePage';
import {GalleryError} from '../GalleryError';
import {Art} from '@pages/Gallery/museums';

const listingOf = ({title, artistInfo}: Art): Listing => ({
  title: `${title} · ${names.gallery.title}`,
  description: maybe(artistInfo).map(artist => `${title}, by ${artist}, from the gallery’s wall.`).orElse(`${title}, from the gallery’s wall.`)
});

const PieceHeader = () => {
  const {easel} = useArtPiece();
  const {title, listed} = easel.reply === 'answered'
    ? {title: easel.answer.title, listed: listingOf(easel.answer)}
    : {title: 'A piece', listed: names.gallery};
  return <Header pageName={title} listed={listed}>
    <Search className="header-settings"/>
  </Header>;
};
import {renamedChoices} from '../renamed-choices';

export const ErrorBoundary = GalleryError;

export const Room: FC = () =>
  <ToRenamedChoices renamed={renamedChoices}>
    <GalleryProviders gallery={Paths.artGallery}>
      <PieceHeader/>
      <main className={mainLook}><ArtGalleryPiecePage/></main>
    </GalleryProviders>
  </ToRenamedChoices>;
