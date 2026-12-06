type Classes = {
  of: (...looks: (string | boolean | undefined)[]) => string;
};

export const classes: Classes = {
  of: (...looks) => looks.filter(look => typeof look === 'string' && look !== '').join(' ').trim()
};
