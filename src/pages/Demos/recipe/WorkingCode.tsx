import {FC, Fragment} from 'react';
import {fileNames} from '@components/samples';
import {repository} from '@navigation';
import {BreakableWords} from '../BreakableWords';

export const WorkingCode: FC<{paths: readonly string[]}> = ({paths}) =>
  <p className="caption ink">The working code on the site: {paths.map((path, at) => <Fragment key={path}>
    {at > 0 && ', '}
    <a className="signpost" href={repository.file(path)} target="_blank" rel="noreferrer">
      <BreakableWords sign="/" words={fileNames.of(path)}/></a>
  </Fragment>)}</p>;
