// each is read from its own file, never through the index beside it, for the reason above it
const readDirectly = new Set([
  // the plain-script tables read these two, and the components' index would bring React into their frames
  'src/components/modifierKeys.ts',
  'src/components/unions.ts',
  // the rail reads it through the Gallery's opening on every page, and the museums' index would bring the museums along
  'src/components/museums/museum.ts',
  // the stand-in users server reads it, and the components' index would bring React into its service worker
  'src/components/fibs.ts',
  // the stand-in users server and the build read it, and the usersServer index would bring the page's requests into its
  // service worker
  'src/components/roster/usersServer/usersServer.ts',
  // a component, and every page reads the components' index
  'src/components/MdnLink.tsx',
  // a component only the routes draw, and the root reads the closedRoom index on every page
  'src/page/closedRoom/ClosedRoom.tsx',
  // the plain-script tables read it, and the pageTime index would bring React into their frames
  'src/page/pageTime/browserClock.ts',
  // two pages read it, and every page reads the searchParams index
  'src/navigation/searchParams/boundedNumber.ts',
  // the rail reads it through Practice on every page, and the Record's index would bring the moments along
  'src/pages/Record/concerns.ts',
  // the rail reads it through Drag sort's book on every page, and the part's index exports components
  'src/pages/Demos/part/neighbors.ts',
  // the rail reads it through the tabs' books on every page, and the part's index exports components
  'src/pages/Demos/part/partBook.ts',
  // the plain-script tables read the settings' index, and this hook would bring React into their frames
  'src/pages/Demos/readerSettings/useControls.ts',
  // it holds the site's style sheets as text for the frames, and the pages read the frame's index
  'src/pages/Demos/Tables/frame/siteStyleSheets.ts',
  // the Demos' route reads these, and the index.ts beside each one loads on every page
  'src/pages/Demos/DragAndDrop/partPages/dragSortPartsIndex.ts',
  'src/pages/Demos/Tables/partPages/tablesPartsIndex.ts',
  // the names journey reads these through partListings, and the index.ts beside each one brings paths Playwright's type
  // check doesn't have
  'src/pages/Demos/tab/tabs.ts',
  'src/pages/Demos/Accordions/partPages/accordionPartListings.ts',
  'src/pages/Demos/ZIndex/partPages/zIndexPartListings.ts',
  'src/pages/Demos/DragAndDrop/partPages/dragSortPartListings.ts',
  'src/pages/Demos/Charts/partPages/chartPartListings.ts',
  'src/pages/Demos/Tables/partPages/tablePartListings.ts',
  'src/pages/Demos/Tables/partPages/tableTutorialListings.ts'
]);

const backendDirectImports = new Set([
  ...readDirectly,
  // the stand-in users server reads its types, and the roster's index would bring React and the sortable table into its
  // worker's type check, which then fails
  'src/components/roster/profile.ts'
]);

/** @type {(file: string) => Set<string>} */
const readBy = file => file.startsWith('backend/') ? backendDirectImports : readDirectly;

export const directImports = {readBy};
