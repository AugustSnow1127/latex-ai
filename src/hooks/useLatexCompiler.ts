import { useState, useEffect } from 'react';
import { compileLatex as compileLatexAPI, checkCompileStatus } from '../services/api';

export const useLatexCompiler = () => {
  const [isCompiling, setIsCompiling] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [compilerAvailable, setCompilerAvailable] = useState(false);

  useEffect(() => {
    const checkCompiler = async () => {
      try {
        const status = await checkCompileStatus();
        setCompilerAvailable(status.available);
        setIsReady(true);

        if (status.available) {
          console.log('✅ LaTeX compiler is available');
        } else {
          console.warn('⚠️ LaTeX compiler is not available');
          setError('LaTeX compiler not installed on server');
        }
      } catch (err) {
        console.error('Failed to check compiler status:', err);
        setError('Failed to connect to backend');
        setIsReady(true);
      }
    };

    checkCompiler();
  }, []);

  const compileLatex = async (latexCode: string): Promise<string | null> => {
    if (!isReady) {
      setError('Compiler not ready');
      return null;
    }

    if (!compilerAvailable) {
      setError('LaTeX compiler is not available on the server');
      return null;
    }

    setIsCompiling(true);
    setError(null);

    try {
      console.log('📝 Starting LaTeX compilation via backend...');

      // Call backend API to compile LaTeX
      const pdfBlob = await compileLatexAPI(latexCode);

      if (!pdfBlob) {
        throw new Error('No PDF data returned from compiler');
      }

      // Create blob URL from PDF data
      const pdfUrl = URL.createObjectURL(pdfBlob);

      console.log('✅ PDF compiled successfully:', pdfUrl);
      return pdfUrl;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Compilation failed';
      setError(errorMessage);
      console.error('❌ Compilation failed:', err);
      return null;
    } finally {
      setIsCompiling(false);
    }
  };

  return {
    compileLatex,
    isCompiling,
    isReady,
    error,
    isMock: false // No longer using mock mode
  };
};