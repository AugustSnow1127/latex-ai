import { useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Configure PDF.js worker - use CDN to avoid bundling issues
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PdfPreviewProps {
  pdfUrl: string | null;
}

export const PdfPreview: React.FC<PdfPreviewProps> = ({ pdfUrl }) => {
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setLoading(false);
  };

  const changePage = (offset: number) => {
    setPageNumber(prevPageNumber => prevPageNumber + offset);
  };

  const previousPage = () => {
    changePage(-1);
  };

  const nextPage = () => {
    changePage(1);
  };

  if (!pdfUrl) {
    return (
      <div style={{
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f8f9fa',
        color: '#6c757d',
        fontSize: '16px'
      }}>
        <div style={{ textAlign: 'center', maxWidth: '300px' }}>
          <div style={{ marginBottom: '16px', fontSize: '48px' }}>📄</div>
          <div style={{ fontWeight: '600', marginBottom: '8px' }}>PDF Preview</div>
          <div style={{ fontSize: '14px', lineHeight: '1.4' }}>
            Click the "Compile" button to generate a PDF preview from your LaTeX code
          </div>
          <div style={{ fontSize: '12px', marginTop: '12px', opacity: 0.7 }}>
            This demo generates a minimal PDF for testing purposes
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* PDF Controls */}
      <div style={{
        padding: '8px 16px',
        borderBottom: '1px solid #e1e5e9',
        backgroundColor: '#f8f9fa',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontSize: '14px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={previousPage}
            disabled={pageNumber <= 1}
            style={{
              padding: '4px 8px',
              backgroundColor: pageNumber <= 1 ? '#e9ecef' : '#007bff',
              color: pageNumber <= 1 ? '#6c757d' : 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: pageNumber <= 1 ? 'not-allowed' : 'pointer',
              fontSize: '12px'
            }}
          >
            Previous
          </button>

          <span style={{ color: '#495057' }}>
            Page {pageNumber} of {numPages}
          </span>

          <button
            onClick={nextPage}
            disabled={pageNumber >= numPages}
            style={{
              padding: '4px 8px',
              backgroundColor: pageNumber >= numPages ? '#e9ecef' : '#007bff',
              color: pageNumber >= numPages ? '#6c757d' : 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: pageNumber >= numPages ? 'not-allowed' : 'pointer',
              fontSize: '12px'
            }}
          >
            Next
          </button>
        </div>

        <a
          href={pdfUrl}
          download="document.pdf"
          style={{
            color: '#007bff',
            textDecoration: 'none',
            fontSize: '12px',
            padding: '4px 8px',
            border: '1px solid #007bff',
            borderRadius: '4px'
          }}
        >
          Download
        </a>
      </div>

      {/* PDF Viewer */}
      <div style={{
        flex: 1,
        overflow: 'auto',
        backgroundColor: '#525659',
        display: 'flex',
        justifyContent: 'center',
        padding: '20px'
      }}>
        {loading && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: '14px'
          }}>
            Loading PDF...
          </div>
        )}

        <Document
          file={pdfUrl}
          onLoadSuccess={onDocumentLoadSuccess}
          loading={<div style={{ color: 'white', textAlign: 'center', padding: '20px' }}>Loading PDF...</div>}
          error={<div style={{ color: '#ff6b6b', textAlign: 'center', padding: '20px' }}>Failed to load PDF. Please try compiling again.</div>}
        >
          <Page
            pageNumber={pageNumber}
            renderTextLayer={true}
            renderAnnotationLayer={true}
            scale={1.2}
          />
        </Document>
      </div>
    </div>
  );
};