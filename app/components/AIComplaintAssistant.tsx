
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
      content: "Hello! I'm Lumi, Accessly's AI complaint assistant. Tell me about the public problem you want to report. You can describe it in your own words.\n\nNot sure which Local Government Area you live in? Don't worry. You can use your current location to help identify it, or enter your location manually."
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

      setMessages([
        ...updatedMessages,
        {
          role: 'assistant',
          content: aiResult.reply
        }
      ]);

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
        lga: location.lga || '',
        town: location.town || '',
        landmark: location.landmark || ''
      },
      photo: null,
      useGeolocation: false
    });
  };

  return (
    <div className="space-y-5 text-slate-900">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-950">Meet Lumi</h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-700">
            Describe the problem. I&apos;ll help organise your report.
          </p>
        </div>

        <span className="shrink-0 rounded-full border border-green-200 bg-green-50 px-3 py-1 text-xs font-bold text-green-800">
          AI Assisted
        </span>
      </div>

      <div className="max-h-[430px] min-h-[280px] space-y-4 overflow-y-auto rounded-xl border border-slate-300 bg-slate-100 p-4">
        {messages.map((item, index) => (
          <div
            key={index}
            className={`flex ${item.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[92%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 shadow-sm ${
                item.role === 'user'
                  ? 'rounded-br-sm bg-green-800 text-white'
                  : 'rounded-bl-sm border border-slate-300 bg-white text-slate-900'
              }`}
            >
              {item.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="rounded-2xl rounded-bl-sm border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-700">
            Lumi is thinking...
          </div>
        )}
      </div>

      {error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-800">
          {error}
        </p>
      )}

      <form onSubmit={sendMessage} className="flex gap-2">
        <input
          value={message}
          onChange={event => setMessage(event.target.value)}
          placeholder="Describe the problem or answer a question..."
          disabled={loading}
          className="min-w-0 flex-1 rounded-lg border border-slate-400 bg-white p-3 text-base text-slate-950 placeholder:text-slate-500 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-700 disabled:bg-slate-100 disabled:text-slate-500"
        />

        <button
          type="submit"
          disabled={loading || !message.trim()}
          className="rounded-lg bg-green-800 px-5 py-3 text-sm font-bold text-white hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Send
        </button>
      </form>

      {result && (
        <div className="space-y-4 rounded-xl border border-slate-300 bg-white p-4 sm:p-5">
          <h3 className="font-bold text-slate-950">
            Complaint information collected
          </h3>

          <div className="grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <p className="font-medium text-slate-600">Category</p>
              <p className="mt-1 font-bold text-slate-950">{result.category}</p>
            </div>

            <div>
              <p className="font-medium text-slate-600">Suggested office</p>
              <p className="mt-1 font-bold text-slate-950">{result.suggestedOffice}</p>
            </div>

            <div>
              <p className="font-medium text-slate-600">Local Government Area</p>
              <p className="mt-1 font-bold text-slate-950">
                {result.location.lga || 'Not yet identified'}
              </p>
            </div>

            <div>
              <p className="font-medium text-slate-600">Town or community</p>
              <p className="mt-1 font-bold text-slate-950">
                {result.location.town || 'Not yet provided'}
              </p>
            </div>
          </div>

          {!result.location.lga && (
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
              <p className="text-sm leading-relaxed text-blue-950">
                Your Local Government Area has not yet been identified. You can use your current location or enter the details manually in the next step.
              </p>
            </div>
          )}

          {result.complaintDraft && (
            <div className="rounded-lg border border-green-200 bg-green-50 p-4">
              <p className="mb-2 text-sm font-bold text-green-950">
                Formal complaint draft
              </p>
              <p className="whitespace-pre-wrap text-sm leading-6 text-slate-900">
                {result.complaintDraft}
              </p>
            </div>
          )}

          {result.needsMoreInformation && (
            <p className="rounded-lg bg-amber-50 p-3 text-sm font-medium text-amber-900">
              More information is needed. Continue the conversation to complete your report.
            </p>
          )}

          {result.followUpQuestions.length > 0 && (
            <div className="space-y-2 text-sm text-slate-800">
              <p className="font-bold text-slate-950">Information still needed:</p>
              {result.followUpQuestions.map((question, index) => (
                <p key={index}>â€¢ {question}</p>
              ))}
            </div>
          )}

          {!result.needsMoreInformation && result.complaintDraft && (
            <button
              type="button"
              onClick={useThisReport}
              className="w-full rounded-lg bg-green-800 px-5 py-3 font-bold text-white transition hover:bg-green-900"
            >
              Use This Report
            </button>
          )}

          {result.complaintDraft && (
            <p className="text-xs leading-relaxed text-slate-600">
              The suggested office is not an officially verified assignment. You will review the report before it is saved.
            </p>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-300 pt-4">
        <button
          type="button"
          onClick={onBack}
          className="text-sm font-semibold text-slate-700 hover:text-green-800"
        >
          â† Back to reporting options
        </button>

        <p className="text-xs font-medium text-slate-600">
          Your approval is required before saving.
        </p>
      </div>
    </div>
  );
}

