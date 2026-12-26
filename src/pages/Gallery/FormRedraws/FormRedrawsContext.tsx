import {FC, PropsWithChildren, useEffect, useReducer} from 'react';
import {NavigationType, useLocation, useNavigationType} from 'react-router';
import {usePage} from '@page/thePage';
import {formRedraws} from './formRedraws';
import {TheFormRedraws} from './theFormRedraws';

export const FormRedrawsContext: FC<PropsWithChildren> = ({children}) => {
  const page = usePage();
  const {key} = useLocation();
  const replaced = useNavigationType() === NavigationType.Replace;
  const [redraws, dispatch] = useReducer(formRedraws.reduce, key, formRedraws.startingAt);
  if (key !== redraws.locationKey) dispatch(formRedraws.moved({locationKey: key, replaced}));
  // React can miss a move that Back undoes before it is drawn, so the forms' keys count the browser's own word of it
  useEffect(() => {
    const went = (): void => dispatch(formRedraws.went());
    page.addEventListener('popstate', went);
    return () => page.removeEventListener('popstate', went);
  }, [page]);
  return <TheFormRedraws.Provider value={formRedraws.keyOf(redraws)}>{children}</TheFormRedraws.Provider>;
};
