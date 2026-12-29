import {FC, useEffect, useState} from 'react';
import {ScrollRestoration, useLocation} from 'react-router';
import {not} from '@ryandur/sand';
import {scrollPlace} from '@navigation';
import {usePagePaints} from '@page';
import {usePage} from '@page/pageWindow';

// ScrollRestoration takes scrolling over as the page hydrates, and a browser stops restoring the reader's place then.
// The router doesn't restore it on a page that was built. So the page the reader arrives on is the browser's to restore
// until it has loaded, and for two frames more, since WebKit restores just after the load listeners.
// This works only because our effect runs after ScrollRestoration's, which sets 'manual'
export const PlaceRestoration: FC = () => {
  const {key} = useLocation();
  const [arrivedAt] = useState(key);
  const isWhereTheyArrived = key === arrivedAt;
  const page = usePage();
  const [fault] = useState(() => typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('fault'));
  const paints = usePagePaints();
  useEffect(() => {
    if (not(isWhereTheyArrived)) return;
    const over = new AbortController();
    const routerTakesOver = (): void => {
      page.history.scrollRestoration = fault === 'out' ? 'auto' : 'manual';
      over.abort();
    };
    const inTwoFrames = (): void => {
      const first = paints.requestAnimationFrame(() => {
        const second = paints.requestAnimationFrame(routerTakesOver);
        over.signal.addEventListener('abort', () => paints.cancelAnimationFrame(second));
      });
      over.signal.addEventListener('abort', () => paints.cancelAnimationFrame(first));
    };
    page.history.scrollRestoration = 'auto';
    if (fault === 'early') routerTakesOver();
    if (page.document.readyState === 'complete') inTwoFrames();
    else page.addEventListener('load', inTwoFrames);
    return () => {
      page.removeEventListener('load', inTwoFrames);
      if (fault === 'kept') page.history.scrollRestoration = 'auto';
      else routerTakesOver();
    };
  }, [fault, isWhereTheyArrived, page, paints]);
  return <ScrollRestoration getKey={scrollPlace.named}/>;
};
