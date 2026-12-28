import {Menu} from '@components/Menu';
import {FC} from 'react';
import {profile} from '../profile';
import {usersActions} from '../usersActions';
import {useUsersDispatch} from '../useUsersDispatch';
import {useUser} from '../useUser';
import {CarriedLink, linkClick} from '@navigation/carried-link';
import {openings} from '../openings';
import {addingLeaves} from '@pages/Users';

export const UserMenu: FC<{userId: string}> = ({userId}) => {
  const dispatch = useUsersDispatch();
  return useUser(userId).whenFound(user => {
    const id = `menu-${user.id}`;
    const name = profile.fullName(user);
    return <>
      <button type="button" className="menu-toggle borderless field three-dotted rounded-corners raisable reachable"
        popoverTarget={id}
        aria-label={`Actions for ${name}`}/>
      <Menu id={id} tabIndex={-1} popover="auto" className="card rounded-corners lifted sub-title" aria-label={`Actions for ${name}, chosen`}
        onClick={linkClick.closesItsPopover}>
        <li>
          <CarriedLink to={openings.at(user.id, 'view')}
            className="choosable">View</CarriedLink>
        </li>
        <li>
          <CarriedLink to={openings.at(user.id, 'edit')}
            className="choosable">Edit</CarriedLink>
        </li>
        <li>
          <button type="button" className="choosable"
            popoverTarget={id} popoverTargetAction="hide"
            onClick={() => dispatch(usersActions.userRemoved({user}))}>Remove</button>
        </li>
        <li>
          <CarriedLink to={openings.copying(user.id)} leaving={addingLeaves}
            className="choosable">Clone</CarriedLink>
        </li>
      </Menu>
    </>;
  });
};
