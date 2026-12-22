import { createWorker } from "./create-worker";

// No endpoints yet: every /api path is unknown.
export default createWorker(() => undefined);
