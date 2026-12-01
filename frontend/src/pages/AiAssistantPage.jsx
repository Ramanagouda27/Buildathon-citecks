import { useState } from 'react';
import api from '../api/client';
import { getStoredUser } from '../api/auth';

const COPY = {
    en: {
        badge: 'Scheme Assistant',
        title: 'AI Scheme Assistant',
        subtitle: 'Chat for scheme insights, eligibility checks, and application strategies tailored to your profile.',
        greeting: (name) =>
            `Hello ${name || 'Citizen'}! Ask me about eligible municipal schemes, rules, or steps to apply.`,
        starterPrompts: [
            'Which welfare schemes am I eligible for based on my profile?',
            'How can I improve my eligibility or prepare documents to apply?',
            'Explain the income, age, and BPL rules for available schemes.',
        ],
        placeholder: 'Ask about eligibility, income/age/BPL rules, or how to apply...',
        send: 'Send',
        sending: 'Sending...',
        thinking: 'Thinking...',
        retrying: 'Model busy, retrying...',
        emptyReply: 'No response received from the assistant.',
        defaultError: 'Failed to reach the AI Scheme Assistant. Check that the backend and Gemini API key are configured.',
    },
    kn: {
        badge: 'ಯೋಜನೆ ಸಹಾಯಕ',
        title: 'AI ಯೋಜನೆ ಸಹಾಯಕ',
        subtitle: 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಆಧರಿಸಿ ಯೋಜನೆಗಳ ಅರ್ಹತೆ, ನಿಯಮಗಳು ಮತ್ತು ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ವಿಧಾನಗಳ ಬಗ್ಗೆ ವಿಚಾರಿಸಿ.',
        greeting: (name) =>
            `ನಮಸ್ಕಾರ ${name || 'ನಾಗರಿಕರೆ'}! ಅರ್ಹ ಯೋಜನೆಗಳು, ನಿಯಮಗಳು ಅಥವಾ ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ಕ್ರಮಗಳ ಬಗ್ಗೆ ಕೇಳಿ.`,
        starterPrompts: [
            'ನನ್ನ ಪ್ರೊಫೈಲ್ ಆಧಾರದ ಮೇಲೆ ನಾನು ಯಾವ ಕಲ್ಯಾಣ ಯೋಜನೆಗಳಿಗೆ ಅರ್ಹನಾಗಿದ್ದೇನೆ?',
            'ಅರ್ಹತೆಯನ್ನು ಸುಧಾರಿಸಲು ಅಥವಾ ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ದಾಖಲೆಗಳನ್ನು ಹೇಗೆ ಸಿದ್ಧಪಡಿಸುವುದು?',
            'ಲಭ್ಯವಿರುವ ಯೋಜನೆಗಳ ಆದಾಯ, ವಯಸ್ಸು ಮತ್ತು BPL ನಿಯಮಗಳನ್ನು ವಿವರಿಸಿ.',
        ],
        placeholder: 'ಅರ್ಹತೆ, ಆದಾಯ/ವಯಸ್ಸು/BPL ನಿಯಮಗಳು ಅಥವಾ ಅರ್ಜಿ ವಿಧಾನದ ಬಗ್ಗೆ ಕೇಳಿ...',
        send: 'ಕಳುಹಿಸಿ',
        sending: 'ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ...',
        thinking: 'ಯೋಚಿಸಲಾಗುತ್ತಿದೆ...',
        retrying: 'ಸರ್ವರ್ ಬ್ಯುಸಿಯಾಗಿದೆ, ಮರುಪ್ರಯತ್ನಿಸಲಾಗುತ್ತಿದೆ...',
        emptyReply: 'ಸಹಾಯಕರಿಂದ ಯಾವುದೇ ಪ್ರತಿಕ್ರಿಯೆ ಬಂದಿಲ್ಲ.',
        defaultError: 'AI ಯೋಜನೆ ಸಹಾಯಕರನ್ನು ತಲುಪಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಬ್ಯಾಕೆಂಡ್ ಮತ್ತು Gemini API ಕೀ ಸರಿಯಾಗಿದೆಯೇ ಎಂದು ಪರಿಶೀಲಿಸಿ.',
    },
};

function renderInlineMarkdown(text) {
    const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={i}>{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('`') && part.endsWith('`')) {
            return (
                <code
                    key={i}
                    style={{
                        background: 'rgba(0, 0, 0, 0.06)',
                        padding: '1px 5px',
                        borderRadius: '4px',
                        fontSize: '0.88em',
                    }}
                >
                    {part.slice(1, -1)}
                </code>
            );
        }
        return part;
    });
}

function isSeparatorRow(line) {
    const trimmed = line.trim();
    if (!trimmed.includes('|')) return false;
    const cells = trimmed.replace(/^\||\|$/g, '').split('|');
    return cells.length > 0 && cells.every((c) => /^:?-+:?$/.test(c.trim()));
}

function splitTableRow(line) {
    return line
        .trim()
        .replace(/^\||\|$/g, '')
        .split('|')
        .map((c) => c.trim());
}

function StructuredMarkdown({ content }) {
    const lines = content.split('\n');
    const blocks = [];
    let i = 0;

    while (i < lines.length) {
        const line = lines[i];
        const trimmed = line.trim();

        if (!trimmed) {
            i += 1;
            continue;
        }

        if (trimmed === '---' || trimmed === '***') {
            blocks.push(
                <hr
                    key={`hr-${i}`}
                    style={{ border: 'none', borderTop: '1px solid var(--border-card)', margin: '10px 0' }}
                />
            );
            i += 1;
            continue;
        }

        if (
            trimmed.includes('|') &&
            i + 1 < lines.length &&
            isSeparatorRow(lines[i + 1])
        ) {
            const headers = splitTableRow(line);
            i += 2;
            const rows = [];
            while (i < lines.length && lines[i].trim().includes('|') && !isSeparatorRow(lines[i])) {
                rows.push(splitTableRow(lines[i]));
                i += 1;
            }
            blocks.push(
                <div key={`tbl-${i}`} style={{ overflowX: 'auto', margin: '8px 0' }}>
                    <table
                        style={{
                            width: '100%',
                            borderCollapse: 'collapse',
                            fontSize: '0.88rem',
                        }}
                    >
                        <thead>
                        <tr>
                            {headers.map((h, hIdx) => (
                                <th
                                    key={hIdx}
                                    style={{
                                        textAlign: 'left',
                                        padding: '8px 10px',
                                        borderBottom: '2px solid var(--border-card)',
                                        background: 'var(--bg-subtle)',
                                    }}
                                >
                                    {renderInlineMarkdown(h)}
                                </th>
                            ))}
                        </tr>
                        </thead>
                        <tbody>
                        {rows.map((row, rIdx) => (
                            <tr key={rIdx}>
                                {row.map((cell, cIdx) => (
                                    <td
                                        key={cIdx}
                                        style={{
                                            padding: '8px 10px',
                                            borderBottom: '1px solid var(--border-card)',
                                            verticalAlign: 'top',
                                        }}
                                    >
                                        {renderInlineMarkdown(cell)}
                                    </td>
                                ))}
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            );
            continue;
        }

        if (trimmed.startsWith('#### ')) {
            blocks.push(
                <h5 key={`h5-${i}`} style={{ margin: '10px 0 4px', fontSize: '0.98rem', fontWeight: 700 }}>
                    {renderInlineMarkdown(trimmed.slice(5))}
                </h5>
            );
            i += 1;
            continue;
        }
        if (trimmed.startsWith('### ')) {
            blocks.push(
                <h4 key={`h4-${i}`} style={{ margin: '12px 0 6px', fontSize: '1.05rem', fontWeight: 700 }}>
                    {renderInlineMarkdown(trimmed.slice(4))}
                </h4>
            );
            i += 1;
            continue;
        }
        if (trimmed.startsWith('## ')) {
            blocks.push(
                <h3 key={`h3-${i}`} style={{ margin: '12px 0 6px', fontSize: '1.12rem', fontWeight: 700 }}>
                    {renderInlineMarkdown(trimmed.slice(3))}
                </h3>
            );
            i += 1;
            continue;
        }

        if (/^[-*]\s+/.test(trimmed)) {
            const listItems = [];
            while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
                listItems.push(lines[i].trim().replace(/^[-*]\s+/, ''));
                i += 1;
            }
            blocks.push(
                <ul key={`ul-${i}`} style={{ margin: '4px 0 8px', paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {listItems.map((item, idx) => (
                        <li key={idx}>{renderInlineMarkdown(item)}</li>
                    ))}
                </ul>
            );
            continue;
        }

        if (/^\d+\.\s+/.test(trimmed)) {
            const orderedItems = [];
            while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
                orderedItems.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
                i += 1;
            }
            blocks.push(
                <ol key={`ol-${i}`} style={{ margin: '4px 0 8px', paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {orderedItems.map((item, idx) => (
                        <li key={idx}>{renderInlineMarkdown(item)}</li>
                    ))}
                </ol>
            );
            continue;
        }

        const paraLines = [];
        while (
            i < lines.length &&
            lines[i].trim() &&
            !/^[-*]\s+/.test(lines[i].trim()) &&
            !/^\d+\.\s+/.test(lines[i].trim()) &&
            !/^#{2,4}\s+/.test(lines[i].trim()) &&
            lines[i].trim() !== '---' &&
            lines[i].trim() !== '***' &&
            !(i + 1 < lines.length && lines[i].trim().includes('|') && isSeparatorRow(lines[i + 1]))
            ) {
            paraLines.push(lines[i].trim());
            i += 1;
        }
        blocks.push(
            <p key={`p-${i}`} style={{ margin: '4px 0 8px', lineHeight: 1.55 }}>
                {renderInlineMarkdown(paraLines.join(' '))}
            </p>
        );
    }

    return <div>{blocks}</div>;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default function AiAssistantPage() {
    const user = getStoredUser();
    const [language, setLanguage] = useState('en');
    const [messages, setMessages] = useState([
        {
            role: 'assistant',
            text: COPY.en.greeting(user?.fullName),
        },
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [retrying, setRetrying] = useState(false);
    const [error, setError] = useState('');

    const t = COPY[language] || COPY.en;

    const handleLanguageChange = (nextLang) => {
        if (nextLang === language || loading) return;
        setLanguage(nextLang);
        setError('');
        setMessages((prev) => {
            if (prev.length === 1 && prev[0].role === 'assistant') {
                return [{ role: 'assistant', text: COPY[nextLang].greeting(user?.fullName) }];
            }
            return prev;
        });
    };

    const sendQuery = async (queryText) => {
        const cleanQuery = queryText.trim();
        if (!cleanQuery || loading) return;

        setError('');
        setRetrying(false);
        setInput('');
        setMessages((prev) => [...prev, { role: 'user', text: cleanQuery }]);
        setLoading(true);

        const payload = {
            query: cleanQuery,
            message: cleanQuery,
            language,
            profile: user
                ? {
                    age: user.age ?? null,
                    annualIncome: user.annualIncome ?? null,
                    bpl: Boolean(user.bpl),
                    pincode: user.pincode ?? null,
                    zone: user.zone ?? null,
                }
                : null,
        };

        const maxAttempts = 3;
        for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
            try {
                const { data } = await api.post('/ai/assistant', payload);
                const reply =
                    typeof data === 'string'
                        ? data
                        : data?.response || data?.reply || t.emptyReply;

                setMessages((prev) => [...prev, { role: 'assistant', text: reply }]);
                setRetrying(false);
                setLoading(false);
                return;
            } catch (err) {
                const status = err.response?.status;
                const isTransient = !status || status === 503 || status === 429;

                if (isTransient && attempt < maxAttempts) {
                    setRetrying(true);
                    await sleep(1200 * attempt);
                    continue;
                }

                const msg =
                    err.response?.data?.message ||
                    (typeof err.response?.data === 'string' ? err.response.data : '') ||
                    t.defaultError;
                setError(msg);
                setRetrying(false);
                setLoading(false);
                return;
            }
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        sendQuery(input);
    };

    return (
        <main className="page-shell">
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
                <div>
                    <span className="badge" style={{ marginBottom: '8px' }}>{t.badge}</span>
                    <h2 className="page-title">{t.title}</h2>
                    <p className="page-subtitle">{t.subtitle}</p>
                </div>

                <div style={{ display: 'flex', gap: '6px' }} role="group" aria-label="Language selector">
                    <button
                        type="button"
                        className={`btn ${language === 'en' ? 'btn-primary' : 'btn-secondary'}`}
                        disabled={loading}
                        onClick={() => handleLanguageChange('en')}
                    >
                        English
                    </button>
                    <button
                        type="button"
                        className={`btn ${language === 'kn' ? 'btn-primary' : 'btn-secondary'}`}
                        disabled={loading}
                        onClick={() => handleLanguageChange('kn')}
                    >
                        ಕನ್ನಡ
                    </button>
                </div>
            </div>

            {error && <div className="alert-error">{error}</div>}

            <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {t.starterPrompts.map((prompt) => (
                        <button
                            key={prompt}
                            type="button"
                            className="btn btn-secondary"
                            disabled={loading}
                            onClick={() => sendQuery(prompt)}
                        >
                            {prompt}
                        </button>
                    ))}
                </div>

                <div
                    style={{
                        minHeight: '320px',
                        maxHeight: '520px',
                        overflowY: 'auto',
                        padding: '14px',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--bg-subtle)',
                        border: '1px solid var(--border-card)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px',
                    }}
                >
                    {messages.map((msg, idx) => (
                        <div
                            key={idx}
                            style={{
                                alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                                maxWidth: msg.role === 'user' ? '82%' : '92%',
                                padding: '12px 15px',
                                borderRadius: 'var(--radius-md)',
                                background: msg.role === 'user' ? 'var(--brand-primary)' : 'var(--bg-surface)',
                                color: msg.role === 'user' ? '#ffffff' : 'var(--text-primary)',
                                border: msg.role === 'user' ? 'none' : '1px solid var(--border-card)',
                                whiteSpace: msg.role === 'user' ? 'pre-wrap' : 'normal',
                                fontSize: '0.95rem',
                            }}
                        >
                            {msg.role === 'user' ? (
                                msg.text
                            ) : (
                                <StructuredMarkdown content={msg.text} />
                            )}
                        </div>
                    ))}
                    {loading && (
                        <div style={{ alignSelf: 'flex-start' }}>
                            <span className="badge badge-warn">{retrying ? t.retrying : t.thinking}</span>
                        </div>
                    )}
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '10px' }}>
                    <input
                        type="text"
                        className="input"
                        placeholder={t.placeholder}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        disabled={loading}
                    />
                    <button type="submit" className="btn btn-primary" disabled={loading || !input.trim()}>
                        {loading ? t.sending : t.send}
                    </button>
                </form>
            </section>
        </main>
    );
}