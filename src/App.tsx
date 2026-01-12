import { useState, useRef } from 'react';
import { LatexEditor, type LatexEditorRef } from './components/Editor/LatexEditor';
import { PdfPreview } from './components/Preview/PdfPreview';
import { SplitPane } from './components/Layout/SplitPane';
import { AIAssistant } from './components/AI/AIAssistant';
import { useLatexCompiler } from './hooks/useLatexCompiler';

const defaultLatex = String.raw`
\documentclass{article}
\usepackage{amsmath}
\usepackage{graphicx}
\usepackage{geometry}

\geometry{a4paper, margin=1in}

\begin{document}

\title{Sample LaTeX Document}
\author{Demo User}
\date{\today}
\maketitle

\section{Introduction}
This is a sample LaTeX document to demonstrate the web-based LaTeX editor. You can edit this text and compile it to see the PDF preview on the right.

\section{Mathematical Equations}
LaTeX is excellent for typesetting mathematical expressions. Here are some examples:

\subsection{Basic Equations}
The famous Einstein's mass-energy equivalence:
\begin{equation}
E = mc^2
\end{equation}

The quadratic formula:
\begin{equation}
x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}
\end{equation}

\subsection{More Complex Mathematics}
The integral of the Gaussian function:
\begin{equation}
\int_{-\infty}^{\infty} e^{-x^2} dx = \sqrt{\pi}
\end{equation}

The Fourier transform:
\begin{equation}
\hat{f}(\xi) = \int_{-\infty}^{\infty} f(x) e^{-2\pi i x \xi} dx
\end{equation}

\section{Lists and Itemization}
\subsection{Bullet List}
\begin{itemize}
    \item First item
    \item Second item
    \item Third item with \textbf{bold text}
    \item Fourth item with \textit{italic text}
\end{itemize}

\subsection{Numbered List}
\begin{enumerate}
    \item Step one: Write LaTeX code
    \item Step two: Click compile button
    \item Step three: View PDF preview
    \item Step four: Download or share
\end{enumerate}

\section{Tables}
Here's a sample table:

\begin{table}[h]
\centering
\begin{tabular}{|l|c|r|}
\hline
\textbf{Left} & \textbf{Center} & \textbf{Right} \\
\hline
Item 1 & 100 & \$10.00 \\
Item 2 & 200 & \$20.00 \\
Item 3 & 300 & \$30.00 \\
\hline
\end{tabular}
\caption{Sample table with alignment}
\end{table}

\section{Conclusion}
This demo shows how you can create a web-based LaTeX editor with real-time compilation and PDF preview. The editor includes:
\begin{itemize}
    \item Syntax highlighting for LaTeX commands
    \item Auto-completion for common LaTeX commands
    \item Real-time PDF compilation
    \item Page navigation in the PDF viewer
    \item AI-powered LaTeX code generation
\end{itemize}

\end{document}
`;

function App() {
  const [latexCode, setLatexCode] = useState(defaultLatex);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [showAI, setShowAI] = useState(false);
  const editorRef = useRef<LatexEditorRef>(null);
  const { compileLatex, isCompiling, isReady, error, isMock } = useLatexCompiler();

  const handleCompile = async () => {
    console.log('Starting compilation...');
    const result = await compileLatex(latexCode);
    console.log('Compilation result:', result);
    if (result) {
      setPdfUrl(result);
      console.log('PDF URL set:', result);
    }
  };

  const handleInsertCode = (code: string) => {
    if (editorRef.current) {
      editorRef.current.insertAtCursor('\n' + code + '\n');
    }
  };

  // Three-column layout: AI Assistant | Editor | Preview
  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw' }}>
      {/* AI Assistant Panel */}
      {showAI && (
        <div style={{ width: '350px', height: '100%', flexShrink: 0 }}>
          <AIAssistant
            onInsertCode={handleInsertCode}
            isVisible={showAI}
            onToggle={() => setShowAI(false)}
          />
        </div>
      )}

      {/* Editor and Preview */}
      <div style={{ flex: 1, height: '100%', minWidth: 0 }}>
        <SplitPane
          left={
            <LatexEditor
              ref={editorRef}
              value={latexCode}
              onChange={setLatexCode}
              onCompile={handleCompile}
              isCompiling={isCompiling}
            />
          }
          right={
            <div style={{ height: '100%', position: 'relative' }}>
              {/* Error Display */}
              {error && (
                <div style={{
                  position: 'absolute',
                  top: '0',
                  left: '0',
                  right: '0',
                  backgroundColor: '#f8d7da',
                  color: '#721c24',
                  padding: '12px',
                  borderBottom: '1px solid #f5c6cb',
                  zIndex: 10,
                  fontSize: '14px'
                }}>
                  <strong>Error:</strong> {error}
                </div>
              )}

              {/* Mock Mode Warning */}
              {isMock && !error && (
                <div style={{
                  position: 'absolute',
                  top: '0',
                  left: '0',
                  right: '0',
                  backgroundColor: '#e2e3e5',
                  color: '#383d41',
                  padding: '12px',
                  borderBottom: '1px solid #d6d8db',
                  zIndex: 10,
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}>
                  <span>⚠️</span>
                  <div>
                    <strong>Offline Mode:</strong> The online compiler is unreachable. Using mock preview.
                  </div>
                </div>
              )}

              {/* Engine Status */}
              {!isReady && (
                <div style={{
                  position: 'absolute',
                  top: error ? '60px' : '0',
                  left: '0',
                  right: '0',
                  backgroundColor: '#fff3cd',
                  color: '#856404',
                  padding: '12px',
                  borderBottom: '1px solid #ffeaa7',
                  zIndex: 10,
                  fontSize: '14px',
                  textAlign: 'center'
                }}>
                  Loading LaTeX engine...
                </div>
              )}

              <PdfPreview pdfUrl={pdfUrl} />
            </div>
          }
        />
      </div>

      {/* AI Toggle Button (when hidden) */}
      {!showAI && (
        <AIAssistant
          onInsertCode={handleInsertCode}
          isVisible={showAI}
          onToggle={() => setShowAI(true)}
        />
      )}
    </div>
  );
}

export default App;
