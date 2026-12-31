import {FC, PropsWithChildren} from 'react';
import {useNavigate} from 'react-router';
import {bannerChange, useBannerDispatch} from '@banners';
import {useEnvironment} from '@environment';
import {Paths} from '@navigation';
import {useCarriedAddress} from '@navigation/searchParams';
import {usePageTime} from '@page/pageTime';
import {usePage} from '@page/pageWindow';
import {openingNames} from './openingNames';
import {Notice, UsersProvider} from '@components/roster';

export const LiveRoster: FC<PropsWithChildren> = ({children}) => {
  const navigate = useNavigate();
  const dispatchBanner = useBannerDispatch();
  const {usersDomain} = useEnvironment();
  const {serviceWorker} = usePage().navigator;
  const {dayOf, after} = usePageTime();
  const adding = useCarriedAddress().without(openingNames).toward(Paths.users);
  const onSaved = (): void => void navigate(adding.address);
  const noticeOf = (sentence: string): Notice => {
    const raised = bannerChange.raised(sentence);
    return {
      raise: () => dispatchBanner(raised),
      lower: () => dispatchBanner(bannerChange.lowered({id: raised.banner.id})),
      withdrawAllAlike: () => dispatchBanner(bannerChange.withdrawn({message: sentence}))
    };
  };

  return <UsersProvider needs={{usersDomain, dayOf, after, workers: serviceWorker, onSaved, noticeOf}}>
    {children}
  </UsersProvider>;
};
