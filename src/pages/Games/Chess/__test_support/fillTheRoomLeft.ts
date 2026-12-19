export const fillTheRoomLeft = (size = 4_000_000): void => {
  if (size < 1) return;
  try {
    window.localStorage.setItem(`filler ${window.localStorage.length}`, 'x'.repeat(size));
    fillTheRoomLeft(size);
  } catch {
    fillTheRoomLeft(Math.floor(size / 2));
  }
};
