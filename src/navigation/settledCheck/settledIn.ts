import {DataRouter, Location} from 'react-router';

export type SettledCheck = (location: Location) => boolean;

// the router moves on before React draws it, so only the router knows whether a drawing is still where the reader is
export const settledIn = (router: DataRouter): SettledCheck => ({key}) => {
  const {location, navigation} = router.state;
  return navigation.state === 'idle' && location.key === key;
};
