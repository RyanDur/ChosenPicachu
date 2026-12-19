import {FC} from 'react';
import {maybe} from '@ryandur/sand';
import {age} from '../age';
import {FriendsList} from '../FriendsList';
import {UserMenu} from './UserMenu';
import {
  Body, Cell, Column, DraggableColumn, DragSortable, Headers, lostHold, ResizeHandle, Row, RowHeader, SortMenu,
  useDragSortable
} from '@components/DragSortableTable';
import {useUsersDispatch} from '../useUsersDispatch';
import {useUsersSelector} from '../useUsersSelector';
import {usersActions} from '../usersActions';
import {usersSelectors} from '../usersSelectors';
import {userColumns} from '../columns';
import {arrangements, tableReports, tableReads} from '@components/DragSortableTable/model';
import {profile} from '../profile';

export const UsersTable: FC = () => {
  const dispatch = useUsersDispatch();
  const users = useUsersSelector(usersSelectors.users);
  const columns = useUsersSelector(usersSelectors.columns);

  const sortable = useDragSortable(columns, userColumns.seated(users));

  return <DragSortable value={sortable}>
    <table ref={sortable.table} id="users-table" className={sortable.className}
      onPointerDownCapture={lostHold.takeOver(sortable.dispatch, sortable.now)}>
      <caption className="off-screen">User candidates</caption>
      <thead>
        <Headers
          onColumnMoved={({column, to}) => dispatch(arrangements.columnMoved(column, to))}
          onSorted={({column, direction}) => dispatch(arrangements.sorted(column, direction))}>
          <Column column="full-name" className="full-name">
            <span className="ellipsis">Full Name</span>
            <ResizeHandle column="full-name"/>
          </Column>
          <DraggableColumn column="home-city" className="home-city">
            <span className="ellipsis">Home City</span>
            <ResizeHandle column="home-city"/>
          </DraggableColumn>
          <DraggableColumn column="age" className="age">
            <span className="ellipsis">Age</span>
            <SortMenu column="age"/>
            <ResizeHandle column="age"/>
          </DraggableColumn>
          <DraggableColumn column="friends" className="friends">
            <span className="ellipsis">Friends</span>
            <ResizeHandle column="friends"/>
          </DraggableColumn>
          <Column column="works-from-home" className="works-from-home">
            <span className="ellipsis">Works from Home</span>
            <SortMenu column="works-from-home"/>
            <ResizeHandle column="works-from-home"/>
          </Column>
        </Headers>
      </thead>
      <Body
        onRowMoved={({row, to, standing}) => dispatch(arrangements.rowMoved(row, to, standing))}>
        {users.map(user => {
          const name = profile.fullName(user);
          return <Row key={user.id}>
            <RowHeader column="full-name" row={user.id} label={name}/>
            <Cell column="home-city" row={user.id}>{user.homeAddress.city}</Cell>
            <Cell column="age" row={user.id}>{maybe(user.person.dateOfBirth).map(age.of).map(age.worded).orElse('')}</Cell>
            <Cell column="friends" row={user.id}>
              <FriendsList userId={user.id}/>
            </Cell>
            <Cell column="works-from-home" row={user.id} className="last-column">
              {userColumns.worksFromHome(user)}
              <UserMenu user={user} name={name} onRemoved={() => dispatch(usersActions.userRemoved(user))}/>
            </Cell>
          </Row>;
        })}
      </Body>
    </table>
    <output className="off-screen" htmlFor="users-table" aria-label="move report">{tableReports.spoken(tableReads.report(sortable))}</output>
  </DragSortable>;
};
