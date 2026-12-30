export const tokenHeader = {
  with: (token: string) => ({headers: {authorization: `Bearer ${token}`}})
};
