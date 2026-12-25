import {Entry, Item, itemLinkLook, Menu} from '@components/Menu';
import {classes} from '@components';
import {FC, MouseEvent} from 'react';
import {maybe} from '@ryandur/sand';
import {profile} from '../profile';
import {usersActions} from '../usersActions';
import {useUsersDispatch} from '../useUsersDispatch';
import {useUser} from '../useUser';
import {CarriedLink} from '@navigation/carried-link';
import {openings} from '../openings';
import {addingLeaves} from '@pages/Users';

const dismissed = ({currentTarget: followed}: MouseEvent<HTMLAnchorElement>): void => {
  maybe(followed.closest<HTMLElement>(':popover-open')).map(menu => menu.hidePopover());
};

export const UserMenu: FC<{userId: string}> = ({userId}) => {
  const dispatch = useUsersDispatch();
  return useUser(userId).whenFound(user => {
    const id = `menu-${user.id}`;
    const name = profile.fullName(user);
    return <>
      <button type="button" className="menu-toggle borderless field three-dotted rounded-corners raisable reachable"
        popoverTarget={id}
        aria-label={`Actions for ${name}`}/>
      <Menu id={id} tabIndex={-1} popover="auto" className="card rounded-corners lifted" aria-label={`Actions for ${name}, chosen`}>
        <Entry>
          <CarriedLink to={openings.at(user.id, 'view')}
            onClick={dismissed} className={classes.of(itemLinkLook, 'sub-title')}>View</CarriedLink>
        </Entry>
        <Entry>
          <CarriedLink to={openings.at(user.id, 'edit')}
            onClick={dismissed} className={classes.of(itemLinkLook, 'sub-title')}>Edit</CarriedLink>
        </Entry>
        <Entry>
          <Item className="sub-title"
            popoverTarget={id} popoverTargetAction="hide"
            onClick={() => dispatch(usersActions.userRemoved({user}))}>Remove</Item>
        </Entry>
        <Entry>
          <CarriedLink to={openings.copying(user.id)} leaving={addingLeaves}
            onClick={dismissed} className={classes.of(itemLinkLook, 'sub-title')}>Clone</CarriedLink>
        </Entry>
      </Menu>
    </>;
  });
};
