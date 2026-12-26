import {FC, ReactElement, useContext, useState} from 'react';
import {maybe} from '@ryandur/sand';
import {classes, PropsWithClassName} from '@components';
import {loadingLook} from '@components/Loading';
import {CarriedLink} from '@navigation/carried-link';
import {GalleryLinks} from '@pages/Gallery/Links';
import noImage from '../../../assets/icons/missing-art.svg?url';
import './Image.css';
import {standInLook} from '@pages/Gallery/standInLook';
import {Art} from '@pages/Gallery/museums';
import {pictureSizes} from './pictureSizes';

type Arrival = 'arriving' | 'shown' | 'missing';

type ImageProps = PropsWithClassName<{
  piece: Art;
  sizes: (typeof pictureSizes)[keyof typeof pictureSizes];
  linkEnabled?: boolean;
  priority?: boolean;
  lazy?: boolean;
}>;

const thePiece = ({picture}: Art) => ({
  whenPictured: (drawn: (artImage: NonNullable<Art['picture']>) => ReactElement, missing: () => ReactElement): ReactElement =>
    maybe(picture).either(drawn, missing)
});

export const Image: FC<ImageProps> = (
  {
    piece,
    sizes,
    className,
    linkEnabled = true,
    priority = false,
    lazy = false
  }) => {
  const [arrival, arrived] = useState<Arrival>('arriving');
  const {gallery} = useContext(GalleryLinks);

  return arrival === 'missing' ?
    <img alt={`${piece.title} would not load`}
      className={classes.of('image', standInLook)}
      src={noImage}/> : thePiece(piece).whenPictured(({src, srcSet}) => {
      const artImage = <img className={classes.of('image', className, arrival === 'arriving' && 'arriving')}
        referrerPolicy="no-referrer"
        onError={() => arrived('missing')}
        onLoad={() => arrived('shown')}
        fetchPriority={priority ? 'high' : 'auto'}
        loading={lazy ? 'lazy' : undefined}
        srcSet={srcSet}
        sizes={sizes}
        alt={piece.altText} title={piece.title}
        src={src}/>;
      return <>
        {linkEnabled
          ? <CarriedLink to={`${gallery}${piece.id}`} aria-label={piece.title}
            className="scrim looking-glassed liftable">{artImage}</CarriedLink>
          : artImage}
        {arrival === 'arriving' && <progress className={loadingLook} aria-label="loading"/>}
      </>;
    }, () =>
      <img alt={`${piece.title} has nothing to show`}
        className={classes.of('image', standInLook)}
        src={noImage}/>);
};
