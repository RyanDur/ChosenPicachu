import './Loaded.css';
import framed from './Framed.css?frame';
import printed from './Printed.css?sample';
import namedPath from './Named.css?path';

// import './Silenced.css';
export const later = () => import('./Later.css');

export const drawing = {sheet: 'src/drawings/Drawn.css'};

export const sheets = [framed, printed, namedPath];
