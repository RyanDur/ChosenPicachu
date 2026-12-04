import {FC, PropsWithChildren} from 'react';

export const SoThat: FC<PropsWithChildren> = ({children}) => <p className="paragraph">so that {children}.</p>;
