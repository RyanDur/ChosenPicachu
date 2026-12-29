import {FC, ReactElement} from 'react';
import {Outlet, useLocation} from 'react-router';
import {Maybe} from '@ryandur/sand';
import {Header, PageError} from '@page';
import {Room as NoSuchRoom} from '@pages/NoRoom';
import {DemosPage} from './DemosPage';
import {ShownTopic} from './shownTopic';
import {Trading} from '@components/market/Trading';
import {Demo, demoPages} from './demoPages';
import {MovesOn} from './MovesOn';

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

export const ErrorBoundary: FC = () => <><DemoHeader/><main className="app-main field in-view"><PageError/></main></>;

export const Room: FC = () => useAddressedDemo().shownOr(
  ({topic}) => <><MovesOn/><DemoHeader/><main className="app-main field in-view"><Trading>
    <ShownTopic value={topic}><DemosPage><Outlet/></DemosPage></ShownTopic>
  </Trading></main></>,
  () => <><MovesOn/><NoSuchRoom/></>);
