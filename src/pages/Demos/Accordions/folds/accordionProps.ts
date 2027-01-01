import {PropsWithClassName} from '@components';

export type Fold = {heading: string; story: string};
type FoldsProps = {folds: Fold[]};
export type AccordionProps = PropsWithClassName<FoldsProps>;
