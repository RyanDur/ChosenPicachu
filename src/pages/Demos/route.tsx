import {FC, ReactElement} from 'react';
import {Outlet, useLocation} from 'react-router';
import {Maybe} from '@ryandur/sand';
import {Header, PageError} from '@page';
import {Room as NoSuchRoom} from '@pages/NoRoom';
import {DemosPage} from './DemosPage';
import {ShownTabContext} from './shownTabContext';
import {LiveMarket} from './LiveMarket';
import {Demo, demoPages} from './demoPages';
import {RetiredAddressRedirect} from './RetiredAddressRedirect';

type AddressedDemo = {
  whenShown: (show: (demo: Demo) => ReactElement) => ReactElement | null;
  shownOr: (show: (demo: Demo) => ReactElement, notShown: () => ReactElement) => ReactElement;
};

const addressed = (demo: Maybe<Demo>): AddressedDemo => ({
  whenShown: show => demo.map(show).orNull(),
  shownOr: (show, notShown) => demo.either(show, notShown)
});

const useAddressedDemo = (): AddressedDemo => addressed(demoPages.shownAt(useLocation().pathname));

const DemoHeader: FC = () => useAddressedDemo().whenShown(({tab, pageName, listed}) =>
  <Header pageName={pageName} heading={demoPages.headingOf(tab)} listed={listed}/>);

export const ErrorBoundary: FC = () => <><DemoHeader/><main className="app-main field in-view"><PageError/></main></>;

export const Room: FC = () => useAddressedDemo().shownOr(
  ({tab}) => <><RetiredAddressRedirect/><DemoHeader/><main className="app-main field in-view"><LiveMarket>
    <ShownTabContext value={tab}><DemosPage><Outlet/></DemosPage></ShownTabContext>
  </LiveMarket></main></>,
  () => <><RetiredAddressRedirect/><NoSuchRoom/></>);
