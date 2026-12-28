import {FC, useContext, useEffect} from 'react';
import {loadingLook} from '@components/Loading';
import {Image, pictureSizes} from '@pages/Gallery/Image';
import {useGallery} from '@pages/Gallery/Context';
import {GalleryLinks} from '@pages/Gallery/Links';
import {empty, maybe} from '@ryandur/sand';
import {bannerChange, useBannerDispatch} from '@banners';
import {trouble} from '@transport';
import {art as artResource, museumReply} from '@pages/Gallery/museums';
import noImageGallery from '../../../assets/icons/missing-wall.svg?url';
import './Gallery.css';
import {standInLook} from '@pages/Gallery/standInLook';

export const ArtGallery: FC = () => {
  const {
    wall, dispatch, 'gallery-page': page, 'gallery-size': size, 'gallery-search': search, 'gallery-tab': museum
  } = useGallery();
  const {gallery} = useContext(GalleryLinks);
  const dispatchBanner = useBannerDispatch();

  useEffect(() => museumReply.ask(
    maybe(museum).map(source => () => artResource.getAll({page, size, search, source})),
    dispatch,
    error => dispatchBanner(bannerChange.raised(trouble.with('the museum')(error)))
  ), [page, search, museum, size, dispatch, dispatchBanner]);

  return <>
    <ul id="art-gallery">
      {wall.type === 'answered' && wall.answer.pieces.map((piece, index) => <li className="frame" key={piece.id}>
        <figure className="hanging">
          <Image className="piece hung" src={piece.picture?.src} srcSet={piece.picture?.srcSet}
            sizes={pictureSizes.inTheGallery} alt={piece.altText} title={piece.title} to={`${gallery}${piece.id}`}
            fetchPriority={index === 0 ? 'high' : 'auto'} loading={index >= 6 ? 'lazy' : undefined}/>
          <figcaption className="placard trim hairline-outline italic caption ink">{piece.title}</figcaption>
        </figure>
      </li>)}
    </ul>
    {museumReply.awaited(wall) && <progress className={loadingLook} aria-label="loading gallery"/>}
    {wall.type === 'answered' && empty(wall.answer.pieces) &&
        <img className={standInLook} src={noImageGallery} alt="the museum answered with nothing"/>}
    {wall.type === 'refused' && <img className={standInLook} src={noImageGallery} alt="the museum refused to answer"/>}
  </>;
};
