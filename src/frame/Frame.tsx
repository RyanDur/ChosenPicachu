import {FC, PropsWithChildren} from 'react';
import {BannerProvider, Banners} from '@banners';
import {FeedbackDraftProvider} from '@feedback';
import {PageNameProvider} from '@pageName';
import {useArrivalDrawn} from '@navigation/arrival';
import {PageUnknown} from './pageUnknown';
import {PlaceRestoration} from './PlaceRestoration';
import {Rail} from './Rail';

export const Frame: FC<PropsWithChildren<{pageUnknown?: boolean}>> = ({children, pageUnknown = false}) => {
  useArrivalDrawn();
  return <BannerProvider><PageNameProvider><FeedbackDraftProvider><PageUnknown.Provider value={pageUnknown}>
    <Rail/>
    {children}
    <Banners/>
    <PlaceRestoration/>
  </PageUnknown.Provider></FeedbackDraftProvider></PageNameProvider></BannerProvider>;
};
