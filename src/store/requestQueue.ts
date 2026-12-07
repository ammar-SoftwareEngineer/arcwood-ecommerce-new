// Keep reads and writes in order when a customer clicks several times quickly.
export function createRequestQueue() {
  let pending = Promise.resolve();

  return function enqueue<T>(request: () => Promise<T>): Promise<T> {
    const result = pending.then(request);
    pending = result.then(() => undefined, () => undefined);
    return result;
  };
}
