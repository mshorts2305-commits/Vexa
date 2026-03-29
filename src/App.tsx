import React, { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, X, FileText, Brain, GraduationCap, Zap, AlertTriangle, BookOpen } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { sendChatMessage, ChatMessage } from './lib/gemini';

export default function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([{
    role: 'model',
    text: "Welcome to Vexa. I am your Radiologic Technology academic assistant. Upload a PDF, ask a question, or choose a mode below to begin."
  }]);
  const [input, setInput] = useState('');
  const [file, setFile] = useState<{ data: string; mimeType: string; name: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setFile({
        data: reader.result as string,
        mimeType: selectedFile.type,
        name: selectedFile.name,
      });
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleSend = async (text: string = input, attachedFile = file) => {
    if (!text.trim() && !attachedFile) return;

    const newUserMessage: ChatMessage = {
      role: 'user',
      text: text,
      file: attachedFile || undefined,
    };

    setMessages((prev) => [...prev, newUserMessage]);
    setInput('');
    setFile(null);
    setIsLoading(true);

    try {
      // Pass the history without the new message, because sendChatMessage appends it
      const history = messages.filter(m => m.role !== 'model' || m.text !== "Welcome to Vexa. I am your Radiologic Technology academic assistant. Upload a PDF, ask a question, or choose a mode below to begin.");
      
      const responseText = await sendChatMessage(history, text, attachedFile || undefined);
      
      setMessages((prev) => [...prev, { role: 'model', text: responseText }]);
    } catch (error) {
      console.error(error);
      setMessages((prev) => [...prev, { role: 'model', text: "I encountered an error processing your request. Please try again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const quickActions = [
    { label: 'Deep Understanding', icon: Brain, prompt: 'I want to enter Deep Understanding Mode for the following topic/file.' },
    { label: 'Interactive Quiz', icon: Zap, prompt: 'Start interactive exam. 20 questions, MCQ format.' },
    { label: 'Trap Questions', icon: AlertTriangle, prompt: 'Give me Professor Traps and Tricky Questions for this topic.' },
    { label: 'Exam Night', icon: GraduationCap, prompt: 'Exam Night Review mode. Give me the highest-yield ideas and most dangerous trap concepts.' },
    { label: 'Explain like a Beginner', icon: BookOpen, prompt: 'Explain this topic to me like a beginner.' },
  ];

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Sidebar */}
      <div className="w-64 bg-slate-900 text-slate-100 flex flex-col shadow-xl z-10 hidden md:flex">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">Vexa</h1>
          </div>
          <p className="text-xs text-slate-400 mt-2">Master Radiology. Think Deeper. Score Higher.</p>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          <div>
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Modes</h2>
            <div className="space-y-2">
              {quickActions.map((action, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(action.prompt)}
                  className="w-full flex items-center gap-3 px-3 py-2 text-sm rounded-md text-slate-300 hover:bg-slate-800 hover:text-white transition-colors text-left"
                >
                  <action.icon className="w-4 h-4" />
                  {action.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Mobile Header */}
        <div className="md:hidden bg-slate-900 text-white p-4 flex items-center gap-3 shadow-md z-10">
          <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-lg font-bold">Vexa</h1>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 scroll-smooth">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-3xl w-full flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center mt-1 ${
                  msg.role === 'user' ? 'bg-blue-600' : 'bg-slate-800'
                }`}>
                  {msg.role === 'user' ? <span className="text-white text-sm font-medium">U</span> : <Brain className="w-5 h-5 text-white" />}
                </div>
                
                <div className={`flex flex-col gap-2 min-w-0 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                  {msg.file && (
                    <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg p-3 shadow-sm">
                      <FileText className="w-5 h-5 text-blue-500" />
                      <span className="text-sm font-medium text-slate-700 truncate max-w-[200px]">{msg.file.name}</span>
                    </div>
                  )}
                  
                  {msg.text && (
                    <div className={`px-5 py-4 rounded-2xl shadow-sm ${
                      msg.role === 'user' 
                        ? 'bg-blue-600 text-white rounded-tr-none' 
                        : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none prose prose-slate max-w-none prose-p:leading-relaxed prose-pre:bg-slate-900 prose-pre:text-slate-50'
                    }`}
                    dir="auto"
                    >
                      {msg.role === 'user' ? (
                        <p className="whitespace-pre-wrap m-0">{msg.text}</p>
                      ) : (
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {msg.text}
                        </ReactMarkdown>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="max-w-3xl w-full flex gap-4">
                <div className="w-8 h-8 rounded-full bg-slate-800 flex-shrink-0 flex items-center justify-center mt-1">
                  <Brain className="w-5 h-5 text-white" />
                </div>
                <div className="bg-white border border-slate-200 px-5 py-4 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-slate-200">
          <div className="max-w-4xl mx-auto">
            {file && (
              <div className="mb-3 flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-2 rounded-lg w-fit border border-blue-100">
                <FileText className="w-4 h-4" />
                <span className="text-sm font-medium truncate max-w-[200px]">{file.name}</span>
                <button onClick={() => setFile(null)} className="p-1 hover:bg-blue-100 rounded-full transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
            <div className="relative flex items-end gap-2 bg-slate-50 border border-slate-300 rounded-2xl p-2 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent transition-all shadow-sm">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept=".pdf,image/*"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-3 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors"
                title="Attach PDF or Image"
              >
                <Paperclip className="w-5 h-5" />
              </button>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask Vexa a question, or upload a PDF to analyze..."
                className="flex-1 max-h-48 min-h-[44px] bg-transparent border-none focus:ring-0 resize-none py-3 px-2 text-slate-700 placeholder:text-slate-400"
                rows={1}
                style={{ height: 'auto' }}
                onInput={(e) => {
                  const target = e.target as HTMLTextAreaElement;
                  target.style.height = 'auto';
                  target.style.height = `${Math.min(target.scrollHeight, 200)}px`;
                }}
              />
              <button
                onClick={() => handleSend()}
                disabled={(!input.trim() && !file) || isLoading}
                className="p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600 transition-colors shadow-sm"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
            <div className="text-center mt-2">
              <span className="text-xs text-slate-400">Vexa can make mistakes. Verify important medical information.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
