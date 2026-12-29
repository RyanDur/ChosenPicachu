import {FC, PropsWithChildren} from 'react';
import {useNavigate} from 'react-router';
import {bannerChange, useBannerDispatch} from '@banners';
import {useEnvironment} from '@environment';
import {Paths} from '@navigation';
import {useCarriedAddress} from '@navigation/searchParams';
import {addingLeaves} from './addingLeaves';
import {Notice, UsersProvider} from '@components/roster';

export const LiveRoster: FC<PropsWithChildren> = ({children}) => {
  const navigate = useNavigate();
  const dispatchBanner = useBannerDispatch();
  const {workers} = useEnvironment();
  const adding = useCarriedAddress().without(addingLeaves).toward(Paths.users);
  const onSaved = (): void => void navigate(adding.address);
  const noticeOf = (sentence: string): Notice => {
    const raised = bannerChange.raised(sentence);
    return {
      raise: () => dispatchBanner(raised),
      lower: () => dispatchBanner(bannerChange.lowered({id: raised.banner.id})),
      withdrawAllAlike: () => dispatchBanner(bannerChange.withdrawn({message: sentence}))
    };
  };

  return <UsersProvider needs={{workers, onSaved, noticeOf}}>{children}</UsersProvider>;
};
