import {ComponentProps, FC, useState} from 'react';
import {empty, has} from '@ryandur/sand';
import {classes} from '@components';
import {CarriedLink} from '@navigation/carried-link';
import noImage from '../../../assets/icons/missing-art.svg?url';
import './Image.css';
import {pictureSizes} from './pictureSizes';
import '../StandIn.css';

type Arrival = 'arriving' | 'shown' | 'missing';

type ImageProps = Pick<ComponentProps<'img'>, 'src' | 'srcSet' | 'fetchPriority' | 'loading' | 'className'> & {
  sizes: (typeof pictureSizes)[keyof typeof pictureSizes];
  alt: string;
  title: string;
  to?: string;
};

export const Image: FC<ImageProps> = ({src, srcSet, sizes, alt, title, fetchPriority, loading, className, to}) => {
  const [arrival, arrived] = useState<Arrival>('arriving');

  if (arrival === 'missing') return <img alt={`${title} would not load`}
    className="image stand-in"
    src={noImage}/>;

  if (empty(src)) return <img alt={`${title} has nothing to show`}
    className="image stand-in"
    src={noImage}/>;

  const picture = <img className={classes.of('image', className, arrival === 'arriving' && 'arriving')}
    referrerPolicy="no-referrer"
    onError={() => arrived('missing')}
    onLoad={() => arrived('shown')}
    fetchPriority={fetchPriority}
    loading={loading}
    srcSet={srcSet}
    sizes={sizes}
    alt={alt} title={title}
    src={src}/>;

  return <>
    {has(to)
      ? <CarriedLink to={to} aria-label={title} className="scrim looking-glassed liftable">{picture}</CarriedLink>
      : picture}
    {arrival === 'arriving' && <progress className="loading spinning-dots" aria-label="loading"/>}
  </>;
};
