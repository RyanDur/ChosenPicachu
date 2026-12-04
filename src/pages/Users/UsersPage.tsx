import {FC} from 'react';
import {Paths} from '@navigation';
import {addingLeaves} from './adding-leaves';
import {UsersTable} from './UsersTable';
import {UsersProvider} from './UsersProvider';
import {UserInformation} from './UserInformation';
import {useOpened} from './useOpened';
import './UsersPage.css';
import {CarriedLink} from '@navigation/carried-link';

const FormAndRoster: FC = () => {
  const open = useOpened();
  return <>
    <UserInformation className="user-form users card rounded-corners lifted padded"/>

    <section id="user-candidates" aria-labelledby="roster-title" className="user-candidates users card rounded-corners lifted padded contained">
      <h2 id="roster-title" className="roster-title title bold">User Candidates</h2>
      {open.mode === 'viewing' &&
          <CarriedLink to={Paths.users} leaving={addingLeaves} id="add-new-user" className="add-new-user button primary">Add New User</CarriedLink>}
      <UsersTable/>
    </section>
  </>;
};

export const UsersPage: FC = () => <UsersProvider>
  <FormAndRoster/>
</UsersProvider>;
