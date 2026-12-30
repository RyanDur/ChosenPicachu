import {FC} from 'react';
import {Paths} from '@navigation';
import {openingNames} from './openingNames';
import {UsersTable} from './UsersTable';
import {LiveRoster} from './LiveRoster';
import {useOpening} from './useOpening';
import {UserInformation} from './UserInformation';
import './UsersPage.css';
import {CarriedLink} from '@navigation/carriedLink';

const FormAndRoster: FC = () => {
  const open = useOpening();
  return <>
    <UserInformation className="users raised-card padded"/>

    <section id="user-candidates" aria-labelledby="roster-title" className="user-candidates users raised-card padded contained">
      <h2 id="roster-title" className="roster-title title bold">User Candidates</h2>
      {open.type === 'viewing' &&
          <CarriedLink to={Paths.users} leaving={openingNames} id="add-new-user" className="add-new-user button primary">Add New User</CarriedLink>}
      <UsersTable/>
    </section>
  </>;
};

export const UsersPage: FC = () => <LiveRoster>
  <FormAndRoster/>
</LiveRoster>;
