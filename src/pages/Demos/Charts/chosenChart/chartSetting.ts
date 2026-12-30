import * as schema from 'schemawax';
import {ChartKind, chartKinds} from '../chartKinds';

const name = 'demos-builds';

const decoder: schema.Decoder<ChartKind> = schema.literalUnion(...chartKinds.all);

export const chartSetting = {name, decoder} as const;
