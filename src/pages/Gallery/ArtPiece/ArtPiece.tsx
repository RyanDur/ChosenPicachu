import {useParams} from 'react-router';
import {FC, useEffect} from 'react';
import {maybe, nothing} from '@ryandur/sand';
import {useHydration} from '@components';
import {useEasel} from '@pages/Gallery/ArtPiece/easel';
import {Image, pictureSizes} from '@pages/Gallery/Image';
import {useGallery} from '@pages/Gallery/wall';
import {useGalleryCollections} from '@pages/Gallery/useGalleryCollections';
import {openingChoices} from '@pages/Gallery/openingChoices';
import {bannerChange, useBannerDispatch} from '@banners';
import {errorPhrases} from '@transport';
import {Art, museumReply} from '@components/museums';
import noImage from '../../../assets/icons/missing-art.svg?url';
import './ArtPiece.css';
import '../StandIn.css';

const artistOf = ({artistInfo}: Art) => ({
  namedOr: (unnamed: string): string => maybe(artistInfo).orElse(unnamed)
});

export const ArtPiece: FC = () => {
  const {easel, dispatch} = useEasel();
  const collections = useGalleryCollections();
  const dispatchBanner = useBannerDispatch();
  const {'gallery-tab': museum} = useGallery();
  const {id} = useParams<{id: string}>();
  const hydrated = useHydration();

  useEffect(() => museumReply.ask(
    hydrated
      ? maybe(id).map(chosen => () =>
        collections.work({id: chosen, museum: maybe(museum).orElse(openingChoices.museum)}))
      : nothing(),
    dispatch,
    error => dispatchBanner(bannerChange.raised(errorPhrases.with('the museum')(error)))
  ), [collections, hydrated, id, museum, dispatch, dispatchBanner]);

  return <>
    {museumReply.awaited(easel) && <progress className="loading spinning-dots" aria-label="loading piece"/>}
    {easel.type === 'answered' && <figure className="art-work">
      <Image src={easel.answer.picture?.src} srcSet={easel.answer.picture?.srcSet} sizes={pictureSizes.onItsOwnPage}
        alt={easel.answer.altText} title={easel.answer.title}/>
      <figcaption className="artist-display trim hairline-outline italic caption ink">{artistOf(easel.answer).namedOr('Unknown')}</figcaption>
    </figure>}
    {easel.type === 'refused' && <img className="stand-in" src={noImage} alt="the museum refused to answer"/>}
  </>;
};
