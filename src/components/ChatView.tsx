import React, { useState, useRef, useEffect } from 'react';
import { SHRINES, DEITIES } from '../data/shrines';
import { Shrine, Deity } from '../types';
import { Send, Sparkles, MessageSquare, RotateCcw, MapPin, BookOpen, Camera, HelpCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import PageGuide from './PageGuide';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

interface ChatViewProps {
  onNavigateTo: (tab: string, shrineId?: string) => void;
}

export default function ChatView({ onNavigateTo }: ChatViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'ようこそお参りくださいました。私は神社巡りと日本神話の専門AI「神巡（しんじゅん）コンシェルジュ」でございます。\n\n全国の由緒ある神社についてのご質問、ご神徳（ご利益）の相談、神道の作法、または神話に登場する神々について、何でもお尋ねくださいませ。皆様の次の巡礼をより深く、心豊かなものにするお手伝いをいたします。',
      createdAt: new Date().toISOString()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Suggested questions
  const SUGGESTED_QUESTIONS = [
    { text: '今日のおすすめ神社を教えて ⛩️', prompt: '全国の神社のなかから、本日のおすすめの神社を1社紹介してください。祀られている神様やご利益、おすすめの理由も教えてください。' },
    { text: '恋愛・縁結びのご利益がある神社は？ ❤️', prompt: '恋愛成就や縁結びのご利益が特に強い、おすすめの神社を教えてください。どのような神様が祀られているかも解説してください。' },
    { text: 'スサノオノミコトはどんな神様？ ⚡', prompt: '須佐之男命（スサノオノミコト）はどのような神様ですか？ヤマタノオロチ退治のエピソードや、彼を祀る有名な神社について教えてください。' },
    { text: '正しい参拝の作法が知りたいです 🙏', prompt: '神社にお参りする際、鳥居をくぐるところから手水舎の使い方、二礼二拍手一礼の正しい作法まで、神職としての正式なマナーを教えてください。' }
  ];

  // Auto-scroll to bottom when messages change
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `msg_${Date.now()}_user`,
      role: 'user',
      content: textToSend,
      createdAt: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Prepare message history in format required by /api/chat
      const history = [...messages, userMsg].map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ messages: history })
      });

      if (!res.ok) {
        throw new Error('API通信エラーが発生しました');
      }

      const data = await res.json();

      const assistantMsg: ChatMessage = {
        id: `msg_${Date.now()}_assistant`,
        role: 'assistant',
        content: data.reply,
        createdAt: new Date().toISOString()
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg: ChatMessage = {
        id: `msg_${Date.now()}_error`,
        role: 'assistant',
        content: '大変申し訳ございません。通信の途絶、あるいはご神託の取得に失敗いたしました。しばらく時間をおいてから、再度お尋ねください。',
        createdAt: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: 'ようこそお参りくださいました。私は神社巡りと日本神話の専門AI「神巡（しんじゅん）コンシェルジュ」でございます。\n\n全国の由緒ある神社についてのご質問、ご神徳（ご利益）の相談、神道の作法、または神話に登場する神々について、何でもお尋ねくださいませ。',
        createdAt: new Date().toISOString()
      }
    ]);
    setShowResetConfirm(false);
  };

  // Helper function to scan message text and detect mentioned shrines/deities
  const detectEntities = (text: string) => {
    const detectedShrines: Shrine[] = [];
    const detectedDeities: Deity[] = [];

    // Detect Shrines
    SHRINES.forEach(shrine => {
      // Check kanjiName (e.g. 伏見稲荷大社) or general name
      if (text.includes(shrine.kanjiName) || text.includes(shrine.name)) {
        if (!detectedShrines.find(s => s.id === shrine.id)) {
          detectedShrines.push(shrine);
        }
      }
    });

    // Detect Deities
    DEITIES.forEach(deity => {
      const simplifiedKanji = deity.kanjiName.replace('大神', '').replace('命', '');
      if (text.includes(deity.kanjiName) || text.includes(deity.name) || text.includes(simplifiedKanji)) {
        // Simple fuzzy match check
        const simplifiedDeity = deity.kanjiName.substring(0, 4); // Match first few characters e.g. "天照大御神" -> "天照"
        if (text.includes(simplifiedDeity) || text.includes(deity.kanjiName)) {
          if (!detectedDeities.find(d => d.id === deity.id)) {
            detectedDeities.push(deity);
          }
        }
      }
    });

    return { shrines: detectedShrines.slice(0, 2), deities: detectedDeities.slice(0, 2) };
  };

  return (
    <>
      <PageGuide
        tabKey="chat"
        title="神巡コンシェルジュ（相談）の使い方"
        bullets={[
          "AIご神職に相談：日本神話、神々のご利益、神道の参拝作法、または特定神社の由緒など、気になることを和モダンなAIに自由に相談できます。",
          "お勧め質問の活用：お悩み選択や下部に並ぶ質問例をタップするだけで、手軽にAIコンシェルジュに相談を開始できます。",
          "相互リンク連動：AIが回答の中に特定の神社や神様を見つけると、直接地図で確認したり参拝を記録できるカードが表示されます。"
        ]}
      />
      
      <div id="chat_view_container" className="flex flex-col h-[calc(100vh-180px)] max-h-[85vh] bg-white border border-slate-150 rounded-2xl overflow-hidden shadow-xs relative">
      
      {/* Upper Brand Bar / Chat Header (Zeta Styled but with Japanese Modern Torii Colors) */}
      <div className="bg-[#FAF7F2] border-b border-slate-150 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[#C93B2B]/10 flex items-center justify-center text-[#C93B2B]">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
              <span>神巡コンシェルジュ</span>
              <span className="bg-[#C93B2B]/10 text-[#C93B2B] text-[9px] font-bold px-1.5 py-0.5 rounded-full font-mono">GEMINI 3.5</span>
            </h3>
            <p className="text-[9px] text-slate-500 leading-none">神社と神話を語るご神職AI</p>
          </div>
        </div>

        {showResetConfirm ? (
          <div className="flex items-center gap-1 bg-red-50 border border-red-200 rounded-lg p-1 animate-pulse">
            <span className="text-[9px] text-red-600 font-bold px-1">リセット？</span>
            <button
              onClick={handleReset}
              className="bg-red-500 hover:bg-red-600 text-white font-bold text-[8px] px-1.5 py-0.5 rounded cursor-pointer transition-colors"
            >
              はい
            </button>
            <button
              onClick={() => setShowResetConfirm(false)}
              className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-[8px] px-1.5 py-0.5 rounded cursor-pointer transition-colors"
            >
              いいえ
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowResetConfirm(true)}
            title="会話をリセット"
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Chat History Panel (Zeta Flat Styling) */}
      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-5 bg-[#FDFDFD]">
        <AnimatePresence initial={false}>
          {messages.map((msg) => {
            const isAI = msg.role === 'assistant';
            const { shrines, deities } = isAI ? detectEntities(msg.content) : { shrines: [], deities: [] };
            
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 max-w-full ${!isAI ? 'flex-row-reverse' : ''}`}
              >
                {/* Avatar Symbol */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                  isAI ? 'bg-slate-900 text-white' : 'bg-[#C93B2B]/10 text-[#C93B2B]'
                }`}>
                  {isAI ? '⛩️' : '参'}
                </div>

                <div className="flex flex-col gap-1 max-w-[82%]">
                  {/* Zeta Flat Bubble Card (White/border for AI, slightly highlighted for user) */}
                  <div className={`rounded-2xl px-4 py-3 text-xs leading-relaxed border shadow-3xs ${
                    isAI 
                      ? 'bg-white border-slate-150 text-slate-800 font-sans' 
                      : 'bg-slate-900 border-slate-950 text-white font-medium'
                  }`}>
                    {/* Preserve line breaks nicely */}
                    <div className="whitespace-pre-wrap select-text">{msg.content}</div>
                  </div>

                  {/* Zeta Extra Interactive integrations (SHINJUN-specific shortcuts to other pages) */}
                  {isAI && (shrines.length > 0 || deities.length > 0) && (
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {shrines.map(shrine => (
                        <div key={shrine.id} className="flex gap-1">
                          <button
                            onClick={() => onNavigateTo('map', shrine.id)}
                            className="text-[10px] bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold px-2.5 py-1.5 rounded-lg border border-slate-200 transition-all flex items-center gap-1 cursor-pointer"
                          >
                            <MapPin className="w-3 h-3 text-[#C93B2B]" />
                            <span>{shrine.kanjiName}を地図で見る</span>
                          </button>
                          <button
                            onClick={() => onNavigateTo('record', shrine.id)}
                            className="text-[10px] bg-[#C93B2B]/5 hover:bg-[#C93B2B]/10 text-[#C93B2B] font-bold px-2.5 py-1.5 rounded-lg border border-[#C93B2B]/15 transition-all flex items-center gap-1 cursor-pointer"
                          >
                            <Camera className="w-3 h-3" />
                            <span>参拝記録を書く</span>
                          </button>
                        </div>
                      ))}
                      {deities.map(deity => (
                        <button
                          key={deity.id}
                          onClick={() => onNavigateTo('encyclopedia')}
                          className="text-[10px] bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold px-2.5 py-1.5 rounded-lg border border-amber-200 transition-all flex items-center gap-1 cursor-pointer animate-pulse"
                        >
                          <BookOpen className="w-3 h-3 text-amber-600" />
                          <span>図鑑で{deity.kanjiName}を見る</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}

          {/* AI generating indicator */}
          {isLoading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-bold">
                ⛩️
              </div>
              <div className="flex flex-col gap-1 bg-white border border-slate-150 rounded-2xl px-4 py-3 text-xs text-slate-500 shadow-3xs flex-shrink-0">
                <div className="flex items-center gap-2 font-medium">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C93B2B]" />
                  <span>ご神徳を受け取っています...</span>
                </div>
              </div>
            </div>
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Bottom Area (Suggested Questions & Input form) */}
      <div className="bg-[#FAF7F2] border-t border-slate-150 p-3 space-y-2">
        {/* Horizontal scroll of recommended starter questions */}
        {messages.length === 1 && !isLoading && (
          <div className="flex gap-1.5 overflow-x-auto py-1 no-scrollbar -mx-1 px-1">
            {SUGGESTED_QUESTIONS.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(q.prompt)}
                className="flex-shrink-0 text-[10px] bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-800 font-bold px-3 py-1.5 rounded-full border border-slate-200 transition-all cursor-pointer whitespace-nowrap shadow-3xs flex items-center gap-1"
              >
                <span>{q.text}</span>
              </button>
            ))}
          </div>
        )}

        {/* Text Input Container (Zeta Style Input Box) */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputValue);
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={isLoading}
            placeholder="おみくじや神社、神様について何でも相談する..."
            className="flex-1 bg-white border border-slate-200 focus:border-[#C93B2B] focus:ring-1 focus:ring-[#C93B2B]/20 rounded-xl px-4 py-2.5 text-xs outline-none transition-all placeholder-slate-400 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || isLoading}
            className="p-2.5 bg-[#C93B2B] hover:bg-[#B23022] text-white rounded-xl shadow-md transition-all active:scale-95 disabled:opacity-40 disabled:scale-100 cursor-pointer flex items-center justify-center"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
    </>
  );
}
