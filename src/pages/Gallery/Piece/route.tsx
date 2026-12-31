import {FC} from 'react';
import {Paths} from '@navigation';
import {Header} from '@page/Header';
import {useEasel} from '@pages/Gallery/ArtPiece/easel';
import {GalleryProviders} from '@pages/Gallery/GalleryProviders';
import {Search} from '@pages/Gallery/settings/Search';
import {galleryListing} from '@pages/Gallery';
import {ArtPiece} from '@pages/Gallery/ArtPiece';
import {GalleryError} from '../GalleryError';
import {listingBuilder} from './listingBuilder';
import '../GalleryBars.css';

const PieceHeader: FC = () => {
  const {easel} = useEasel();
  const {title, listed} = easel.type === 'answered'
    ? {title: easel.answer.title, listed: listingBuilder.ofPiece(easel.answer)}
    : {title: 'A piece', listed: galleryListing};
  return <Header pageName={title} listed={listed}>
    <Search className="header-settings"/>
  </Header>;
};

export const ErrorBoundary = GalleryError;

export const Room: FC = () =>
  <GalleryProviders gallery={Paths.artGallery}>
    <PieceHeader/>
    <main className="app-main field in-view"><ArtPiece/></main>
  </GalleryProviders>;
