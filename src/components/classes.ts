type Classes = {
  of: (...wanted: (string | boolean | undefined)[]) => string;
};

export const classes: Classes = {
  of: (...wanted) => wanted.filter(className => typeof className === 'string' && className !== '').join(' ').trim()
};
