type Page = Pick<Window, 'document' | 'addEventListener'>;

// React can miss a move that Back undoes before it is drawn, leaving a form showing words the address dropped
export const galleryForms = (page: Page) => ({
  putBackOnBackAndForward: (): void => page.addEventListener('popstate', () =>
    page.document.querySelectorAll<HTMLFormElement>('.search-form, .page-control').forEach(form => form.reset()))
});
