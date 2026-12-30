import {createBrowserRouter} from 'react-router';
import {lazily, siteOpenedBy} from './routes';
import {hydrateSite} from './hydrateSite';

const router = createBrowserRouter([siteOpenedBy(lazily())], {basename: import.meta.env.BASE_URL});
hydrateSite.afresh(router);
