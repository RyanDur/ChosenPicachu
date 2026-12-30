import {FC, PropsWithChildren} from 'react';
import {BannerNewsProvider} from '@banners';
import {Banners} from '@banners/Banners';
import {FeedbackDraftProvider} from '@feedback';
import {PageNameProvider} from '@pageName';
import {useArrivalDrawn} from '@navigation/arrival';
import {UnknownPageContext} from './unknownPageContext';
import {PlaceRestoration} from './PlaceRestoration';
import {Rail} from './Rail';

export const Frame: FC<PropsWithChildren<{pageUnknown?: boolean}>> = ({children, pageUnknown = false}) => {
  useArrivalDrawn();
  return <BannerNewsProvider><PageNameProvider><FeedbackDraftProvider><UnknownPageContext.Provider value={pageUnknown}>
    <Rail/>
    {children}
    <Banners/>
    <PlaceRestoration/>
  </UnknownPageContext.Provider></FeedbackDraftProvider></PageNameProvider></BannerNewsProvider>;
};
