import 'csstype';

declare module 'csstype' {
  // augmenting csstype only works through interface merging — a type alias cannot merge
  // oxlint-disable-next-line typescript/consistent-type-definitions
  interface Properties {
    '--along'?: string;
    '--characters-in-the-longest-choice'?: number;
    '--pill-count'?: number;
    '--stage-block-size'?: string;
    '--starts-places-right'?: number;
    '--share'?: string;
    '--slid-rows'?: number;
    '--moves-to-mark'?: number;
    '--moves-per-tick'?: number;
    '--slid-columns'?: number;
    '--drift-x'?: `${number}px`;
    '--drift-y'?: `${number}px`;
    '--seat-x'?: `${number}px`;
    '--seat-y'?: `${number}px`;
    '--settle-x'?: `${number}px`;
    '--settle-y'?: `${number}px`;
    '--settle-drift-x'?: `${number}px`;
    '--settle-drift-y'?: `${number}px`;
    '--shoved-by'?: `${number}px`;
    '--explode-x'?: `${number}px`;
    '--explode-y'?: `${number}px`;
    '--turn'?: `${number}deg`;
    '--swing'?: `${number}deg`;
    '--approach-anchor'?: string;
    '--measured-height'?: `${number}px`;
    '--shape-x'?: `${number}px`;
    '--shape-foot'?: `${number}px`;
    '--shape-width'?: number;
    '--shape-height'?: number;
  }
}
