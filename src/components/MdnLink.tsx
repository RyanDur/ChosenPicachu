import {FC, PropsWithChildren} from 'react';

type Props = Required<PropsWithChildren<{
  path: string;
}>> & {className?: string};

export const MdnLink: FC<Props> = ({path, className = 'signpost', children}) =>
  <a className={className}
    href={`https://developer.mozilla.org/en-US/docs/${path}`}
    target="_blank"
    rel="noreferrer">{children}</a>;
