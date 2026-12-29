import {FC, PropsWithChildren} from 'react';
import type {Environment} from '@transport';
import {EnvironmentContext} from './environmentContext';

type Props = PropsWithChildren<{readonly environment: Environment}>;

export const EnvironmentProvider: FC<Props> = ({environment, children}) =>
  <EnvironmentContext.Provider value={environment}>{children}</EnvironmentContext.Provider>;
