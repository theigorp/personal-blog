import { createWorker } from "../../src/worker/create-worker";

export default createWorker(() => {
  throw new Error("Secret details of the failure");
});
