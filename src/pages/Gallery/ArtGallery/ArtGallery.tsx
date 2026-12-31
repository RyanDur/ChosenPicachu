import {FC, useEffect} from 'react';
import {Image, pictureSizes} from '@pages/Gallery/Image';
import {useGallery} from '@pages/Gallery/wall';
import {useGalleryCollections} from '@pages/Gallery/useGalleryCollections';
import {useGalleryLinks} from '@pages/Gallery/galleryLinks';
import {empty, maybe} from '@ryandur/sand';
import {bannerChange, useBannerDispatch} from '@banners';
import {errorPhrases} from '@transport';
import {museumReply} from '@components/museums';
import noImageGallery from '../../../assets/icons/missing-wall.svg?url';
import './ArtGallery.css';
import '../StandIn.css';

export const ArtGallery: FC = () => {
  const {
    wall, dispatch, 'gallery-page': page, 'gallery-size': size, 'gallery-search': search, 'gallery-tab': museum
  } = useGallery();
  const {gallery} = useGalleryLinks();
  const collections = useGalleryCollections();
  const dispatchBanner = useBannerDispatch();

  useEffect(() => museumReply.ask(
    maybe(museum).map(chosen => () => collections.pageOfWorks({page, size, search, museum: chosen})),
    dispatch,
    error => dispatchBanner(bannerChange.raised(errorPhrases.with('the museum')(error)))
  ), [collections, page, search, museum, size, dispatch, dispatchBanner]);

  return <>
    <ul id="art-gallery">
      {wall.type === 'answered' && wall.answer.pieces.map((piece, index) => <li className="frame" key={piece.id}>
        <figure className="hanging">
          <Image src={piece.picture?.src} srcSet={piece.picture?.srcSet}
            sizes={pictureSizes.gallery} alt={piece.altText} title={piece.title} to={`${gallery}${piece.id}`}
            fetchPriority={index === 0 ? 'high' : 'auto'} loading={index >= 6 ? 'lazy' : undefined}/>
          <figcaption className="placard trim hairline-outline italic caption ink">{piece.title}</figcaption>
        </figure>
      </li>)}
    </ul>
    {museumReply.awaited(wall) && <progress className="loading spinning-dots" aria-label="loading gallery"/>}
    {wall.type === 'answered' && empty(wall.answer.pieces) &&
        <img className="stand-in" src={noImageGallery} alt="the museum answered with nothing"/>}
    {wall.type === 'refused' && <img className="stand-in" src={noImageGallery} alt="the museum refused to answer"/>}
  </>;
};
