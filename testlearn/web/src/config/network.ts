import { clientApiPrefix, timeouts, limits } from '../../config/network.json';
/** Public BFF settings only. Operator origins belong exclusively to the server. */
export const network = Object.freeze({ clientApiPrefix, timeouts, limits });
