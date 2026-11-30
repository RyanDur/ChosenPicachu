import {ComponentProps, FC} from 'react';

// Safari's plain Tab skips a button with no tabindex written; Button writes one, and a caller's tabIndex wins.
export const Button: FC<ComponentProps<'button'>> = button =>
  <button tabIndex={0} {...button}/>;
