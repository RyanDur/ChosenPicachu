import {FC} from 'react';
import {classes} from '@components';
import {useIsPhone} from '@page';

type NameCellProps = {readonly name: string};

export const NameCell: FC<NameCellProps> = ({name}) => {
  const isPhone = useIsPhone();
  return <th scope="row" className={classes.of('friend-cell bold', isPhone ? 'broken-anywhere' : 'unbroken')}>
    {name}</th>;
};
