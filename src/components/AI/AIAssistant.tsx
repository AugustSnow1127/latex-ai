import { useState, useEffect } from 'react';
import { generateLatex, checkAIStatus, type GenerateLatexResponse } from '../../services/api';

interface AIAssistantProps {
    onInsertCode: (code: string) => void;
    isVisible: boolean;
    onToggle: () => void;
}

export const AIAssistant: React.FC<AIAssistantProps> = ({ onInsertCode, isVisible, onToggle }) => {
    const [prompt, setPrompt] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [result, setResult] = useState<GenerateLatexResponse | null>(null);
    const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
    const [history, setHistory] = useState<Array<{ prompt: string; latex: string }>>([]);

    // Check AI status on mount
    useEffect(() => {
        checkAIStatus().then(status => {
            setAiConfigured(status.configured);
        });
    }, []);

    const handleGenerate = async () => {
        if (!prompt.trim()) return;

        setIsGenerating(true);
        setResult(null);

        try {
            const response = await generateLatex(prompt);
            setResult(response);

            if (response.success && response.latex) {
                setHistory(prev => [{ prompt, latex: response.latex! }, ...prev.slice(0, 4)]);
            }
        } catch (error) {
            setResult({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        } finally {
            setIsGenerating(false);
        }
    };

    const handleInsert = () => {
        if (result?.latex) {
            onInsertCode(result.latex);
            setPrompt('');
            setResult(null);
        }
    };

    const handleUseExample = (example: string) => {
        setPrompt(example);
    };

    const examples = [
        '畫一個紅色的圓',
        '創建一個包含三個節點的流程圖',
        '生成一個 3x3 的表格',
        '寫出二次方程式的解',
        '畫一個座標系統並標註 x 和 y 軸'
    ];

    if (!isVisible) {
        return (
            <button
                onClick={onToggle}
                style={{
                    position: 'fixed',
                    right: '20px',
                    bottom: '20px',
                    width: '56px',
                    height: '56px',
                    borderRadius: '50%',
                    backgroundColor: '#007bff',
                    color: 'white',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '24px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    zIndex: 1000,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}
                title="開啟 AI 助手"
            >
                🤖
            </button>
        );
    }

    return (
        <div style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: '#f8f9fa',
            borderRight: '1px solid #dee2e6'
        }}>
            {/* Header */}
            <div style={{
                padding: '16px',
                backgroundColor: '#007bff',
                color: 'white',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '20px' }}>🤖</span>
                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600' }}>AI 助手</h3>
                </div>
                <button
                    onClick={onToggle}
                    style={{
                        background: 'transparent',
                        border: 'none',
                        color: 'white',
                        cursor: 'pointer',
                        fontSize: '20px',
                        padding: '4px'
                    }}
                    title="關閉"
                >
                    ✕
                </button>
            </div>

            {/* Status Banner */}
            {aiConfigured === false && (
                <div style={{
                    padding: '12px',
                    backgroundColor: '#fff3cd',
                    color: '#856404',
                    fontSize: '13px',
                    borderBottom: '1px solid #ffeaa7'
                }}>
                    ⚠️ AI 服務未配置。請在後端設置 OpenAI API 密鑰。
                </div>
            )}

            {/* Content */}
            <div style={{
                flex: 1,
                overflow: 'auto',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px'
            }}>
                {/* Input Section */}
                <div>
                    <label style={{
                        display: 'block',
                        marginBottom: '8px',
                        fontSize: '14px',
                        fontWeight: '500',
                        color: '#495057'
                    }}>
                        描述您想要的 LaTeX 代碼：
                    </label>
                    <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="例如：畫一個紅色的圓"
                        disabled={isGenerating || aiConfigured === false}
                        style={{
                            width: '100%',
                            minHeight: '100px',
                            padding: '12px',
                            border: '1px solid #ced4da',
                            borderRadius: '4px',
                            fontSize: '14px',
                            fontFamily: 'inherit',
                            resize: 'vertical',
                            boxSizing: 'border-box'
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && e.ctrlKey) {
                                handleGenerate();
                            }
                        }}
                    />
                    <button
                        onClick={handleGenerate}
                        disabled={!prompt.trim() || isGenerating || aiConfigured === false}
                        style={{
                            marginTop: '8px',
                            width: '100%',
                            padding: '10px',
                            backgroundColor: (!prompt.trim() || isGenerating || aiConfigured === false) ? '#6c757d' : '#28a745',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: (!prompt.trim() || isGenerating || aiConfigured === false) ? 'not-allowed' : 'pointer',
                            fontSize: '14px',
                            fontWeight: '500'
                        }}
                    >
                        {isGenerating ? '生成中...' : '生成 LaTeX 代碼 (Ctrl+Enter)'}
                    </button>
                </div>

                {/* Examples */}
                <div>
                    <div style={{
                        fontSize: '13px',
                        fontWeight: '500',
                        color: '#6c757d',
                        marginBottom: '8px'
                    }}>
                        範例指令：
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {examples.map((example, index) => (
                            <button
                                key={index}
                                onClick={() => handleUseExample(example)}
                                disabled={isGenerating}
                                style={{
                                    padding: '8px 12px',
                                    backgroundColor: 'white',
                                    border: '1px solid #dee2e6',
                                    borderRadius: '4px',
                                    cursor: isGenerating ? 'not-allowed' : 'pointer',
                                    fontSize: '13px',
                                    textAlign: 'left',
                                    color: '#495057'
                                }}
                            >
                                {example}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Result */}
                {result && (
                    <div style={{
                        padding: '12px',
                        backgroundColor: result.success ? '#d4edda' : '#f8d7da',
                        border: `1px solid ${result.success ? '#c3e6cb' : '#f5c6cb'}`,
                        borderRadius: '4px'
                    }}>
                        {result.success ? (
                            <>
                                <div style={{
                                    fontSize: '13px',
                                    fontWeight: '500',
                                    color: '#155724',
                                    marginBottom: '8px'
                                }}>
                                    ✅ 生成成功
                                    {result.usage && (
                                        <span style={{ fontSize: '12px', marginLeft: '8px', opacity: 0.8 }}>
                                            ({result.usage.totalTokens} tokens)
                                        </span>
                                    )}
                                </div>
                                {result.warning && (
                                    <div style={{
                                        fontSize: '12px',
                                        color: '#856404',
                                        marginBottom: '8px',
                                        padding: '6px',
                                        backgroundColor: '#fff3cd',
                                        borderRadius: '3px'
                                    }}>
                                        ⚠️ {result.warning}
                                    </div>
                                )}
                                <pre style={{
                                    backgroundColor: '#f8f9fa',
                                    padding: '12px',
                                    borderRadius: '4px',
                                    fontSize: '12px',
                                    overflow: 'auto',
                                    maxHeight: '200px',
                                    margin: '8px 0'
                                }}>
                                    {result.latex}
                                </pre>
                                <button
                                    onClick={handleInsert}
                                    style={{
                                        width: '100%',
                                        padding: '8px',
                                        backgroundColor: '#007bff',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '4px',
                                        cursor: 'pointer',
                                        fontSize: '13px',
                                        fontWeight: '500'
                                    }}
                                >
                                    插入到編輯器
                                </button>
                            </>
                        ) : (
                            <div style={{
                                fontSize: '13px',
                                color: '#721c24'
                            }}>
                                ❌ 生成失敗: {result.error}
                            </div>
                        )}
                    </div>
                )}

                {/* History */}
                {history.length > 0 && (
                    <div>
                        <div style={{
                            fontSize: '13px',
                            fontWeight: '500',
                            color: '#6c757d',
                            marginBottom: '8px'
                        }}>
                            歷史記錄：
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {history.map((item, index) => (
                                <div
                                    key={index}
                                    style={{
                                        padding: '10px',
                                        backgroundColor: 'white',
                                        border: '1px solid #dee2e6',
                                        borderRadius: '4px',
                                        fontSize: '12px'
                                    }}
                                >
                                    <div style={{ fontWeight: '500', marginBottom: '4px', color: '#495057' }}>
                                        {item.prompt}
                                    </div>
                                    <button
                                        onClick={() => onInsertCode(item.latex)}
                                        style={{
                                            padding: '4px 8px',
                                            backgroundColor: '#f8f9fa',
                                            border: '1px solid #dee2e6',
                                            borderRadius: '3px',
                                            cursor: 'pointer',
                                            fontSize: '11px',
                                            color: '#007bff'
                                        }}
                                    >
                                        重新插入
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
