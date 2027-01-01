import {contextThroughHook} from './contextThroughHook.mjs';
import {noDressedElement} from './noDressedElement.mjs';
import {noElementProps} from './noElementProps.mjs';
import {noForwardedProps} from './noForwardedProps.mjs';
import {renderedAsJsx} from './renderedAsJsx.mjs';
import {stateInReducer} from './stateInReducer.mjs';
import {writtenNames} from './writtenNames.mjs';

export const components = {
  rules: {
    'named-where-written': writtenNames, 'rendered-as-jsx': renderedAsJsx, 'no-forwarded-props': noForwardedProps,
    'state-in-a-reducer': stateInReducer, 'no-dressed-element': noDressedElement, 'context-through-a-hook': contextThroughHook,
    'no-element-props': noElementProps
  }
};
