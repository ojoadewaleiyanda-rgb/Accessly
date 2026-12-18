'use client';

import { useState } from 'react';
import type { ComplaintCategory, ComplaintFormData } from '../types/complaint';

interface AIResponse {
  reply: string;
  category: ComplaintCategory;
  description: string;
  location: {
    state: string;
    lga: string;
    town: string;
    landmark: string;
  };
  suggestedOffice: string;
  needsMoreInformation: boolean;
  followUpQuestions: string[];
  complaintDraft: string;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface Props {
  onUseReport: (data: ComplaintFormData) => void;
  onBack: () => void;
}

export default function AIComplaintAssistant({ onUseReport, onBack }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: "Hello! I'm Lumi, Accessly's AI complaint assistant. Tell me about the public problem you want to report. You can describe it in your own words."
    }
  ]);
  const [history, setHistory] = useState<ChatMessage[]>([]);
  const [message, setMessage] = useState('');
  const [result, setResult] = useState<AIResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const sendMessage = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = message.trim();

    if (!text || loading) return;

    const userMessage: ChatMessage = { role: 'user', content: text };
    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    setMessage('');
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'The AI assistant could not respond. Please try again.');
      }

      const aiResult = data as AIResponse;

      if (!aiResult.reply || !aiResult.location) {
        throw new Error('The AI returned an incomplete response. Please try again.');
      }

      setMessages([...updatedMessages, {
        role: 'assistant',
        content: aiResult.reply
      }]);

      setHistory([
        ...history,
        userMessage,
        { role: 'assistant' as const, content: JSON.stringify(aiResult) }
      ].slice(-8));

      setResult(aiResult);
    } catch (err) {
      setMessages(updatedMessages);
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const useThisReport = () => {
    if (!result || !result.complaintDraft) return;

    const location = result.location;

    onUseReport({
      category: result.category,
      description: result.description || result.complaintDraft,
      location: {
        state: location.state || 'Kwara',
        lga: location.lga,
        town: location.town,
        landmark: location.landmark
      },
      photo: null,
      useGeolocation: false
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-navy-900">Meet Lumi</h2>
          <p className="mt-1 text-sm text-gray-500">Describe the problem. I will help organise your report.</p>
        </div>
        <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
          AI Assisted
        </span>
      </div>

      <div className="max-h-[430px] min-h-[280px] space-y-4 overflow-y-auto rounded-xl border border-gray-200 bg-gray-50 p-4">
        {messages.map((item, index) => (
          <div
            key={index}
            className={`flex ${item.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[90%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${
              item.role === 'user'
                ? 'rounded-br-sm bg-green-700 text-white'
                : 'rounded-bl-sm border border-gray-200 bg-white text-gray-800'
            }`}>
              {item.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="rounded-2xl rounded-bl-sm border border-gray-200 bg-white px-4 py-3 text-sm text-gray-500">
            Lumi is thinking...
          </div>
        )}
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <form onSubmit={sendMessage} className="flex gap-2">
        <input
          value={message}
          onChange={event => setMessage(event.target.value)}
          placeholder="Describe the problem or answer a question..."
          disabled={loading}
          className="min-w-0 flex-1 rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600"
        />
        <button
          type="submit"
          disabled={loading || !message.trim()}
          className="rounded-lg bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Send
        </button>
      </form>

      {result && (
        <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-4">
          <h3 className="font-bold text-navy-900">Complaint information collected</h3>

          <div className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <p className="text-gray-500">Category</p>
              <p className="font-semibold text-gray-900">{result.category}</p>
            </div>
            <div>
              <p className="text-gray-500">Suggested office</p>
              <p className="font-semibold text-gray-900">{result.suggestedOffice}</p>
            </div>
            <div>
              <p className="text-gray-500">LGA</p>
              <p className="font-semibold text-gray-900">{result.location.lga || 'Not yet provided'}</p>
            </div>
            <div>
              <p className="text-gray-500">Town or community</p>
              <p className="font-semibold text-gray-900">{result.location.town || 'Not yet provided'}</p>
            </div>
          </div>

          {result.complaintDraft && (
            <div className="rounded-lg bg-green-50 p-4">
              <p className="mb-2 text-sm font-semibold text-green-900">Formal complaint draft</p>
              <p className="whitespace-pre-wrap text-sm leading-6 text-gray-800">{result.complaintDraft}</p>
            </div>
          )}

          {result.needsMoreInformation && (
            <p className="text-sm text-amber-700">
              More information is needed. Continue the conversation to complete your report.
            </p>
          )}

          {result.followUpQuestions.length > 0 && (
            <div className="space-y-1 text-sm text-gray-700">
              <p className="font-semibold">Information still needed:</p>
              {result.followUpQuestions.map((question, index) => (
                <p key={index}>• {question}</p>
              ))}
            </div>
          )}

          {!result.needsMoreInformation && result.complaintDraft && (
            <button
              type="button"
              onClick={useThisReport}
              className="w-full rounded-lg bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800"
            >
              Use This Report
            </button>
          )}

          {result.complaintDraft && (
            <p className="text-xs text-gray-500">
              The suggested office is not an officially verified assignment. You will review the report before it is saved.
            </p>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 pt-4">
        <button type="button" onClick={onBack} className="text-sm font-medium text-gray-600 hover:text-green-700">
          ? Back to reporting options
        </button>
        <p className="text-xs text-gray-500">Your approval is required before saving.</p>
      </div>
    </div>
  );
}


