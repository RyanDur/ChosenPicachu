import {FC, PropsWithChildren} from 'react';

type Props = Required<PropsWithChildren<{
  path: string;
}>> & {inverse?: boolean};

export const Mdn: FC<Props> = ({path, inverse = false, children}) =>
  <a className={inverse ? 'inverse-signpost' : 'signpost'}
    href={`https://developer.mozilla.org/en-US/docs/${path}`}
    target="_blank"
    rel="noreferrer">{children}</a>;
