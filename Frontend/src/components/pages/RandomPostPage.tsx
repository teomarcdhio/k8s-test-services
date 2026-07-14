import { useState } from 'react';
import { fetchRandomPost, RandomPostResponse } from '../../api/client';

export default function RandomPostPage() {
  const [post, setPost] = useState<RandomPostResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFetchPost = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchRandomPost();
      setPost(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch random post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white rounded-lg shadow p-6">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">Random Post Service</h2>
      <p className="text-gray-600 mb-6">Fetch a random post from the backend.</p>

      <button
        onClick={handleFetchPost}
        disabled={loading}
        className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-medium py-2 px-4 rounded-lg transition-colors"
      >
        {loading ? 'Loading...' : 'Get Random Post'}
      </button>

      {error && (
        <div className="mt-4 p-4 bg-red-50 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      {post && (
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold text-gray-700 mb-2">Post #{post.id}</h3>
          <p className="text-lg font-medium text-gray-900 mb-2">{post.title}</p>
          <p className="text-gray-700">{post.body}</p>
        </div>
      )}
    </div>
  );
}
