const refuse = (): never => {
  throw new DOMException('The operation is insecure.', 'SecurityError');
};

const browser = {
  get localStorage(): Storage { return refuse(); },
  get sessionStorage(): Storage { return refuse(); }
};

export const refusingStorage = {refuse, browser};
