import { useEffect, useState } from 'react';
import { checkApiHealth } from '../../services/userService';

/**
 * Fetch API demonstration. This component talks to the API with the native
 * Fetch API instead of Axios and shows the live connection state.
 */
export default function SystemStatus() {
  const [status, setStatus] = useState('checking');
  const [latency, setLatency] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    checkApiHealth()
      .then((result) => {
        if (!active) return;
        setStatus(result.status === 'ok' ? 'online' : 'offline');
        setLatency(result.latencyMs);
      })
      .catch(() => {
        if (active) setStatus('offline');
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const labels = {
    checking: 'Checking API',
    online: latency !== null ? `API online · ${latency} ms` : 'API online',
    offline: 'API offline',
  };

  return (
    <span className={`ft-api-status is-${status}`} title="Health check via Fetch API">
      <span className="ft-api-dot" aria-hidden="true" />
      {labels[status]}
    </span>
  );
}
