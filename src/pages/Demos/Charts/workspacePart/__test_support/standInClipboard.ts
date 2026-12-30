export const standInClipboard = {
  accepting: (): {written: string[]; writeText: (text: string) => Promise<void>} => {
    const written: string[] = [];
    return {written, writeText: async text => void written.push(text)};
  },
  answeringWhenTold: (): {
    writeText: (text: string) => Promise<void>;
    copies: (press: number) => void;
    refuses: (press: number) => void;
  } => {
    const asked: {copied: () => void; refused: (reason: Error) => void}[] = [];
    return {
      writeText: () => new Promise((copied, refused) => void asked.push({copied: () => copied(), refused})),
      copies: press => asked.find((_, index) => index === press)?.copied(),
      refuses: press => asked.find((_, index) => index === press)?.refused(new Error('the browser refused the copy'))
    };
  },
  refusing: {writeText: (): Promise<void> => Promise.reject(new Error('the browser refused the copy'))}
};
