export type Example = {
  context: string;
  action: string;
  outcome: string;
};

export type TableStory = {
  can: string;
  soThat: string;
  said: string;
  examples?: readonly Example[];
  traderView?: string;
};
