import React from 'react';

interface SplitPaneProps {
  left: React.ReactNode;
  right: React.ReactNode;
}

export const SplitPane: React.FC<SplitPaneProps> = ({ left, right }) => {
  return (
    <div style={{
      height: '100vh',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Header */}
      <header style={{
        padding: '12px 24px',
        backgroundColor: '#2c3e50',
        color: 'white',
        borderBottom: '1px solid #34495e',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <h1 style={{ margin: 0, fontSize: '20px', fontWeight: '600' }}>
            LaTeX Editor Demo
          </h1>
          <span style={{
            backgroundColor: '#3498db',
            padding: '2px 8px',
            borderRadius: '12px',
            fontSize: '12px',
            fontWeight: '500'
          }}>
            Beta
          </span>
        </div>
        
        <div style={{ fontSize: '14px', opacity: 0.8 }}>
          Powered by SwiftLaTeX + Monaco Editor
        </div>
      </header>

      {/* Main Content */}
      <div style={{
        flex: 1,
        display: 'flex',
        overflow: 'hidden'
      }}>
        {/* Left Pane - Editor */}
        <div style={{
          flex: '1',
          borderRight: '1px solid #e1e5e9',
          backgroundColor: '#ffffff',
          display: 'flex',
          flexDirection: 'column',
          minWidth: '0'
        }}>
          {left}
        </div>

        {/* Right Pane - Preview */}
        <div style={{
          flex: '1',
          backgroundColor: '#f8f9fa',
          display: 'flex',
          flexDirection: 'column',
          minWidth: '0'
        }}>
          {right}
        </div>
      </div>
    </div>
  );
};