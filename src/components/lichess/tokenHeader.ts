export const tokenHeader = {
  with: (token: string) => ({authorization: `Bearer ${token}`})
};
