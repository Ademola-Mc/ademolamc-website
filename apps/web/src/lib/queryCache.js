export function createQueryCache(ttl = 300000) {
  const entries = new Map();
  return {
    read(key, load) {
      const current = entries.get(key);
      if (current && current.expires > Date.now()) return current.promise;
      const entry = {
        expires: Infinity
      };
      entry.promise = Promise.resolve().then(load).then(data => {
        entry.expires = Date.now() + ttl;
        return data;
      }).catch(error => {
        if (entries.get(key) === entry) entries.delete(key);
        throw error;
      });
      entries.set(key, entry);
      return entry.promise;
    },
    invalidate(key) {
      entries.delete(key);
    }
  };
}
