import {FC, ReactElement} from 'react';
import {Outlet, useLocation} from 'react-router';
import {useSearchParamsOnceHydrated} from '@navigation/search-params';
import {Maybe} from '@ryandur/sand';
import {Header, mainLook, PageError} from '@page';
import {Room as NoSuchRoom} from '@pages/NoRoom';
import {DemosPage} from './DemosPage';
import {ShownTopic} from './shown-topic';
import {Trading} from './Market/Trading';
import {useLiveChoices} from './useLiveChoices';
import {Demo, demoPages} from './demo-pages';
import {retiredChoices} from './retired-choices';
import {retiredPace} from './retired-pace';
import {MovesOn} from './MovesOn';
import {movedAddress} from './moved-address';

type AddressedDemo = {
  whenShown: (show: (demo: Demo) => ReactElement) => ReactElement | null;
  shownOr: (show: (demo: Demo) => ReactElement, notShown: () => ReactElement) => ReactElement;
};

const addressed = (demo: Maybe<Demo>): AddressedDemo => ({
  whenShown: show => demo.map(show).orNull(),
  shownOr: (show, notShown) => demo.either(show, notShown)
});

const useAddressedDemo = (): AddressedDemo => addressed(demoPages.shownAt(useLocation().pathname));

const DemoHeader: FC = () => useAddressedDemo().whenShown(({topic, pageName, listed}) =>
  <Header pageName={pageName} heading={demoPages.headingOf(topic)} listed={listed}/>);

export const ErrorBoundary: FC = () => <><DemoHeader/><main className={mainLook}><PageError/></main></>;

export const Room: FC = () => {
  const moved = retiredPace.movedFrom(useLocation().pathname, useSearchParamsOnceHydrated());
  useLiveChoices(retiredChoices, moved.isNothing);
  return useAddressedDemo().shownOr(
    ({topic}) => <><MovesOn to={movedAddress(moved)}/><DemoHeader/><main className={mainLook}><Trading>
      <ShownTopic value={topic}><DemosPage><Outlet/></DemosPage></ShownTopic>
    </Trading></main></>,
    () => <NoSuchRoom/>);
};
