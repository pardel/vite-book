# Station kit

Shared code for every Northern Heights Line app: station names, icons and signs.
Import from the package root: `import { stationName } from './station-kit'`.

None of the kit's modules does anything when it is imported, except set up
its own internal tables. If nothing from a module is used, the module is not
needed.
