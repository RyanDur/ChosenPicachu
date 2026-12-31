import {BannerNewsProvider} from '@banners';
import {Banners} from '@banners/Banners';
import {NavigationType, Outlet} from 'react-router';
import {FC, PropsWithChildren} from 'react';
import './index.css';
import './BasePage.css';
import {environment} from '@transport';
import {Frame} from '@frame';
import {AddressRenaming} from '@frame/AddressRenaming';
import {useLastHistoryStep} from '@page';
import {Header} from '@page/Header';
import {closedListings, PageError} from '@page/closedRoom';
import {classes} from '@components';
import {SiteProviders} from './SiteProviders';

const base = import.meta.env.BASE_URL;

export const Layout: FC<PropsWithChildren> = ({children}) => {
  const pushedLast = useLastHistoryStep() === NavigationType.Push;
  return <html lang="en">
    <head>
      <meta charSet="UTF-8"/>
      <link rel="icon" type="image/svg+xml" href={`${base}favicon.svg`}/>
      <link rel="preconnect" href="https://www.artic.edu"/>
      <link rel="preconnect" href="https://framemark.vam.ac.uk"/>
      <link rel="preconnect" href="https://api.artic.edu"/>
      <link rel="preconnect" href="https://api.vam.ac.uk"/>
      <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
      <script src={`${base}env.js`}/>
    </head>
    <body id="root" className={classes.of('backdrop', pushedLast && 'pushed-last')}>
      <SiteProviders environment={environment}>{children}</SiteProviders>
      <noscript className="frame-note">
        <p>
          Found a mistake, or a better way? Say so on the
          site’s <a href="https://github.com/RyanDur/ChosenPicachu/discussions">Discussions page on GitHub</a>.
        </p>
      </noscript>
    </body>
  </html>;
};

export const ErrorBoundary: FC = () =>
  <BannerNewsProvider>
    <Header pageName="Closed site" listed={closedListings.site}/>
    <main className="app-main field">
      <PageError>{closedListings.site.description}</PageError>
    </main>
    <Banners/>
  </BannerNewsProvider>;

export const Root: FC = () => <AddressRenaming><Frame><Outlet/></Frame></AddressRenaming>;
