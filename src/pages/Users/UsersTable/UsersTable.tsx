import {FC} from 'react';
import {maybe} from '@ryandur/sand';
import {age} from './age';
import {usePageTime} from '@page/pageTime';
import {FriendsList} from './FriendsList';
import {UserMenu} from './UserMenu';
import {Body, Cell, Column, DraggableColumn, Headers, Row, SortMenu, Table} from '@components/DragSortableTable';
import {RowHeader} from '@components/DragSortableTable/RowHeader';
import {SortableTableProvider, useArrangedTable} from '@components/DragSortableTable/sortableTable';
import {ResizeHandle} from '@components/DragSortableTable/ResizeHandle';
import {profile, useUsersDispatch, useUsersSelector, usersSelectors, userColumns} from '@components/roster';
import {arrangements, tableReports, tableReads} from '@components/DragSortableTable/model';

export const UsersTable: FC = () => {
  const dispatch = useUsersDispatch();
  const today = usePageTime().today();
  const users = useUsersSelector(usersSelectors.users(today));
  const columns = useUsersSelector(usersSelectors.columns);

  const sortable = useArrangedTable(columns, userColumns.seated(users, today));

  return <SortableTableProvider value={sortable}>
    <Table id="users-table">
      <caption className="off-screen">User candidates</caption>
      <thead>
        <Headers
          onColumnMoved={({column, to}) => dispatch(arrangements.columnMoved({column, to}))}
          onSorted={({column, direction}) => dispatch(arrangements.sorted({column, direction}))}>
          <Column column="full-name" className="full-name">
            <ResizeHandle column="full-name"/>
          </Column>
          <DraggableColumn column="home-city" className="home-city">
            <ResizeHandle column="home-city"/>
          </DraggableColumn>
          <DraggableColumn column="age" className="age">
            <SortMenu column="age"/>
            <ResizeHandle column="age"/>
          </DraggableColumn>
          <DraggableColumn column="friends" className="friends">
            <ResizeHandle column="friends"/>
          </DraggableColumn>
          <Column column="works-from-home" className="works-from-home">
            <SortMenu column="works-from-home"/>
            <ResizeHandle column="works-from-home"/>
          </Column>
        </Headers>
      </thead>
      <Body
        onRowMoved={({row, to, standing}) => dispatch(arrangements.rowMoved({row, to, standing}))}>
        {users.map(user => {
          const name = profile.fullName(user);
          return <Row key={user.id}>
            <RowHeader column="full-name" row={user.id} label={name}/>
            <Cell column="home-city" row={user.id}>{user.homeAddress.city}</Cell>
            <Cell column="age" row={user.id}>{
              maybe(user.person.dateOfBirth).map(born => age.worded(age.of(born, today))).orElse('')
            }</Cell>
            <Cell column="friends" row={user.id}>
              <FriendsList userId={user.id}/>
            </Cell>
            <Cell column="works-from-home" row={user.id} className="last-column">
              {userColumns.worksFromHome(user)}
              <UserMenu userId={user.id}/>
            </Cell>
          </Row>;
        })}
      </Body>
    </Table>
    <output className="off-screen" htmlFor="users-table" aria-label="move report">{tableReports.spoken(tableReads.report(sortable))}</output>
  </SortableTableProvider>;
};
