import {ComponentProps, FC} from 'react';

// Safari's plain Tab skips a button with no tabindex written.
export const DemoButton: FC<ComponentProps<'button'>> = button =>
  <button tabIndex={0} {...button}/>;
