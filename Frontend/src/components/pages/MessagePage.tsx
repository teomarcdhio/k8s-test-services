import { useState } from 'react';
import {
  createMessage,
  fetchAllMessages,
  fetchMessage,
  Message,
} from '../../api/client';

export default function MessagePage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [specificMessage, setSpecificMessage] = useState<Message | null>(null);
  const [newContent, setNewContent] = useState('');
  const [messageId, setMessageId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const clearFeedback = () => {
    setError(null);
    setSuccess(null);
  };

  const handleGetAll = async () => {
    clearFeedback();
    setLoading(true);
    try {
      const data = await fetchAllMessages();
      setMessages(data);
      setSpecificMessage(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch messages');
    } finally {
      setLoading(false);
    }
  };

  const handleGetSpecific = async () => {
    clearFeedback();
    const id = parseInt(messageId, 10);
    if (Number.isNaN(id) || id <= 0) {
      setError('Please enter a valid message ID');
      return;
    }

    setLoading(true);
    try {
      const data = await fetchMessage(id);
      setSpecificMessage(data);
      setMessages([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch message');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();

    if (!newContent.trim()) {
      setError('Message content cannot be empty');
      return;
    }

    setLoading(true);
    try {
      const data = await createMessage({ content: newContent.trim() });
      setSuccess(`Message created with ID ${data.id}`);
      setNewContent('');
      setMessages([]);
      setSpecificMessage(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create message');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white rounded-lg shadow p-6">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">Message Service</h2>
      <p className="text-gray-600 mb-6">Create, retrieve, and list messages.</p>

      <form onSubmit={handleCreate} className="mb-6">
        <label htmlFor="message-content" className="block font-medium text-gray-700 mb-2">
          New Message
        </label>
        <textarea
          id="message-content"
          value={newContent}
          onChange={(e) => setNewContent(e.target.value)}
          placeholder="Enter message content..."
          rows={3}
          className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="mt-3 bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white font-medium py-2 px-4 rounded-lg transition-colors"
        >
          {loading ? 'Creating...' : 'Create Message'}
        </button>
      </form>

      <div className="flex flex-wrap gap-3 mb-6">
        <button
          onClick={handleGetAll}
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-medium py-2 px-4 rounded-lg transition-colors"
        >
          Get All Messages
        </button>

        <div className="flex gap-2">
          <input
            type="number"
            value={messageId}
            onChange={(e) => setMessageId(e.target.value)}
            placeholder="Message ID"
            min={1}
            className="border border-gray-300 rounded-lg px-3 py-2 w-32 focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <button
            onClick={handleGetSpecific}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            Get Message
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 p-4 bg-green-50 text-green-700 rounded-lg">
          {success}
        </div>
      )}

      {specificMessage && (
        <div className="p-4 bg-gray-50 rounded-lg mb-4">
          <h3 className="font-semibold text-gray-700 mb-2">Message #{specificMessage.id}</h3>
          <p className="text-gray-900">{specificMessage.content}</p>
        </div>
      )}

      {messages.length > 0 && (
        <div className="p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold text-gray-700 mb-3">All Messages ({messages.length})</h3>
          <ul className="space-y-3">
            {messages.map((msg) => (
              <li key={msg.id} className="border-b border-gray-200 last:border-0 pb-2 last:pb-0">
                <span className="font-medium text-gray-800">#{msg.id}:</span>{' '}
                <span className="text-gray-700">{msg.content}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
