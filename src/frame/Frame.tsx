import {FC, PropsWithChildren} from 'react';
import {BannerProvider, Banners} from '@banners';
import {FeedbackProvider} from '@feedback';
import {PageNameProvider} from '@pageName';
import {useArrivalDrawn} from '@navigation/arrival';
import {PageUnknown} from './pageUnknown';
import {PlaceRestoration} from './PlaceRestoration';
import {Rail} from './Rail';

export const Frame: FC<PropsWithChildren<{pageUnknown?: boolean}>> = ({children, pageUnknown = false}) => {
  useArrivalDrawn();
  return <BannerProvider><PageNameProvider><FeedbackProvider><PageUnknown.Provider value={pageUnknown}>
    <Rail/>
    {children}
    <Banners/>
    <PlaceRestoration/>
  </PageUnknown.Provider></FeedbackProvider></PageNameProvider></BannerProvider>;
};
