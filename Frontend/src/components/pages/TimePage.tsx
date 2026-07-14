import { useState } from 'react';
import { fetchTime, TimeResponse } from '../../api/client';

export default function TimePage() {
  const [response, setResponse] = useState<TimeResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFetchTime = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchTime();
      setResponse(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch time');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white rounded-lg shadow p-6">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">Time Service</h2>
      <p className="text-gray-600 mb-6">Fetch the current date and time from the backend.</p>

      <button
        onClick={handleFetchTime}
        disabled={loading}
        className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-medium py-2 px-4 rounded-lg transition-colors"
      >
        {loading ? 'Loading...' : 'Get Current Time'}
      </button>

      {error && (
        <div className="mt-4 p-4 bg-red-50 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      {response && (
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold text-gray-700 mb-2">Response</h3>
          <p className="text-gray-900">{response.time}</p>
        </div>
      )}
    </div>
  );
}
