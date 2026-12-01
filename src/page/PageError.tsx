import {FC, PropsWithChildren} from 'react';
import {Paths} from '@navigation';
import {CarriedLink} from '@navigation/search-params';
import {useBannerWhileShown} from '@banners';

const closed = 'This room is closed.';

export const PageError: FC<PropsWithChildren> = ({children = 'Something in this room broke. The rest of the site is open.'}) => {
  useBannerWhileShown(closed);

  return <section className="prose" aria-labelledby="closed-room">
    <h2 id="closed-room" className="title bold">{closed}</h2>
    <p className="paragraph">{children}</p>
    <CarriedLink className="signpost" to={Paths.home}>Back to the front door</CarriedLink>
  </section>;
};
