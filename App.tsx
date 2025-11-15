import React, { useState, useRef, useEffect } from 'react';
import { sendSmsRequest } from './services/apiService';
import { Spinner } from './components/Spinner';

const App: React.FC = () => {
    const [phoneNumber, setPhoneNumber] = useState('');
    const [messageCount, setMessageCount] = useState('10');
    const [logs, setLogs] = useState<{ message: string; type: 'success' | 'failure' }[]>([]);
    const [summary, setSummary] = useState({ success: 0, failure: 0 });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    
    const logsEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }

    useEffect(scrollToBottom, [logs]);

    const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        
        if (!phoneNumber || !messageCount) {
            setError('الرجاء إدخال رقم الهاتف وعدد الرسائل.');
            return;
        }

        if (!phoneNumber.startsWith("01") || phoneNumber.length !== 11) {
             setError("❌ الرقم غير صحيح. يجب أن يبدأ بـ 01 ويكون مكونًا من 11 رقمًا.");
             return;
        }
        
        const count = parseInt(messageCount, 10);
        if (isNaN(count) || count <= 0) {
            setError('الرجاء إدخال عدد صحيح وموجب للرسائل.');
            return;
        }

        setIsLoading(true);
        setLogs([]);
        setSummary({ success: 0, failure: 0 });

        const formattedNumber = "2" + phoneNumber;
        
        for (let i = 0; i < count; i++) {
            const result = await sendSmsRequest(formattedNumber);
            
            setLogs(prevLogs => [...prevLogs, { message: `[${i + 1}/${count}] ${result.message}`, type: result.success ? 'success' : 'failure' }]);
            
            if (result.success) {
                setSummary(prev => ({ ...prev, success: prev.success + 1 }));
            } else {
                setSummary(prev => ({ ...prev, failure: prev.failure + 1 }));
            }
            
            // Random delay between 1 to 3 seconds
            const randomDelay = Math.random() * 2000 + 1000;
            await delay(randomDelay);
        }

        setIsLoading(false);
    };

    return (
        <div className="min-h-screen bg-gray-900 text-gray-200 flex flex-col items-center justify-center p-4 font-sans">
            <div className="w-full max-w-2xl mx-auto">
                <header className="text-center mb-8">
                    <h1 className="text-4xl md:text-5xl font-bold text-cyan-400 drop-shadow-[0_2px_2px_rgba(0,255,255,0.4)]">
                        Mina SMS Tool <i className="fa-solid fa-rocket text-red-500"></i>
                    </h1>
                    <p className="text-gray-400 mt-2">اهلا ومرحبا بكم في عالم مينا</p>
                </header>

                <main className="bg-gray-800/50 backdrop-blur-sm rounded-2xl shadow-2xl shadow-cyan-500/10 p-6 md:p-8 border border-cyan-500/20">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-300 mb-2">
                                رقم الضحية <i className="fa-solid fa-mobile-screen-button ml-2"></i>
                            </label>
                            <input
                                id="phoneNumber"
                                type="tel"
                                value={phoneNumber}
                                onChange={(e) => setPhoneNumber(e.target.value)}
                                placeholder="مثال: 01xxxxxxxxx"
                                disabled={isLoading}
                                className="w-full bg-gray-900/50 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-all"
                            />
                        </div>

                        <div>
                             <label htmlFor="messageCount" className="block text-sm font-medium text-gray-300 mb-2">
                                عدد الرسائل <i className="fa-solid fa-hashtag ml-2"></i>
                            </label>
                            <input
                                id="messageCount"
                                type="number"
                                value={messageCount}
                                onChange={(e) => setMessageCount(e.target.value)}
                                placeholder="مثال: 50"
                                disabled={isLoading}
                                className="w-full bg-gray-900/50 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-all"
                            />
                        </div>

                        {error && <p className="text-red-400 text-center bg-red-900/30 p-3 rounded-lg">{error}</p>}

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center transition-all duration-300 ease-in-out transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
                        >
                            {isLoading ? <Spinner /> : <><i className="fa-solid fa-paper-plane mr-2"></i> إبدأ الهجوم ⚡😈</>}
                        </button>
                    </form>

                    {(logs.length > 0 || isLoading) && (
                        <div className="mt-8">
                            <h2 className="text-xl font-semibold mb-4 text-center">سجل الإرسال</h2>
                             <div className="bg-gray-900/70 h-64 max-h-64 overflow-y-auto rounded-lg p-4 border border-gray-700 font-mono text-sm space-y-2">
                                {logs.map((log, index) => (
                                    <p key={index} className={`${log.type === 'success' ? 'text-green-400' : 'text-red-400'}`}>
                                       {log.type === 'success' ? '✅' : '❌'} {log.message}
                                    </p>
                                ))}
                                {isLoading && <p className="text-yellow-400 animate-pulse">جاري الإرسال...</p>}
                                <div ref={logsEndRef} />
                            </div>

                            <div className="mt-4 bg-gray-800 p-4 rounded-lg text-center">
                                 <h3 className="text-lg font-semibold mb-2">📊 ملخص الهجوم</h3>
                                <div className="flex justify-around">
                                    <p className="text-green-400"><span className="font-bold">{summary.success}</span> نجاح</p>
                                    <p className="text-red-400"><span className="font-bold">{summary.failure}</span> فشل</p>
                                </div>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default App;