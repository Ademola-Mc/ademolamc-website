import { useEffect, useRef, useState } from 'react';
import { createQueryCache } from '@/lib/queryCache';
const cache = createQueryCache();
export default function useQuery(key, load) {
  const loader = useRef(load);
  loader.current = load;
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState({
    key: null,
    data: null,
    error: null,
    loading: true
  });
  useEffect(() => {
    let active = true;
    setState({
      key,
      data: null,
      error: null,
      loading: true
    });
    cache.read(key, () => loader.current()).then(data => {
      if (active) setState({
        key,
        data,
        error: null,
        loading: false
      });
    }).catch(error => {
      if (active) setState({
        key,
        data: null,
        error,
        loading: false
      });
    });
    return () => {
      active = false;
    };
  }, [key, revision]);
  const retry = () => {
    cache.invalidate(key);
    setRevision(v => v + 1);
  };
  return {
    ...(state.key === key ? state : {
      data: null,
      error: null,
      loading: true
    }),
    retry
  };
}
