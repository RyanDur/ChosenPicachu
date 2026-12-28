import {useParams} from 'react-router';
import {FC, useEffect} from 'react';
import {maybe, nothing} from '@ryandur/sand';
import {useHydrated} from '@components';
import {loadingLook} from '@components/Loading';
import {useArtPiece} from '@pages/Gallery/ArtPiece/Context';
import {Image, pictureSizes} from '@pages/Gallery/Image';
import {useGallery} from '@pages/Gallery/Context';
import {opening} from '@pages/Gallery/opening';
import {bannerChange, useBannerDispatch} from '@banners';
import {trouble} from '@transport';
import {art, Art, museumReply} from '@pages/Gallery/museums';
import noImage from '../../../assets/icons/missing-art.svg?url';
import './Piece.css';
import {standInLook} from '@pages/Gallery/standInLook';

const theArtist = ({artistInfo}: Art) => ({
  namedOr: (unnamed: string): string => maybe(artistInfo).orElse(unnamed)
});

export const ArtPiece: FC = () => {
  const {easel, dispatch} = useArtPiece();
  const dispatchBanner = useBannerDispatch();
  const {'gallery-tab': museum} = useGallery();
  const {id} = useParams<{id: string}>();
  const hydrated = useHydrated();

  useEffect(() => museumReply.ask(
    hydrated
      ? maybe(id).map(chosen => () => art.get({id: chosen, source: maybe(museum).orElse(opening.museum)}))
      : nothing(),
    dispatch,
    error => dispatchBanner(bannerChange.raised(trouble.with('the museum')(error)))
  ), [hydrated, id, museum, dispatch, dispatchBanner]);

  return <>
    {museumReply.awaited(easel) && <progress className={loadingLook} aria-label="loading piece"/>}
    {easel.type === 'answered' && <figure className="art-work">
      <Image src={easel.answer.picture?.src} srcSet={easel.answer.picture?.srcSet} sizes={pictureSizes.onItsOwnPage}
        alt={easel.answer.altText} title={easel.answer.title} className="piece hung"/>
      <figcaption className="artist-display trim hairline-outline italic caption ink">{theArtist(easel.answer).namedOr('Unknown')}</figcaption>
    </figure>}
    {easel.type === 'refused' && <img className={standInLook} src={noImage} alt="the museum refused to answer"/>}
  </>;
};
