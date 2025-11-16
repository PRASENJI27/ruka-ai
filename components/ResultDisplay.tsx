import React, { useState, useMemo } from 'react';
import { VercelIcon, DownloadIcon, GitHubIcon, LoadingSpinnerIcon, DesktopIcon, TabletIcon, MobileIcon, SunIcon, MoonIcon } from './icons';

interface ResultDisplayProps {
  content: string;
  onReset: () => void;
  isStreaming: boolean;
}

type PreviewMode = 'desktop' | 'tablet' | 'mobile';
type Theme = 'light' | 'dark';

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ content, onReset, isStreaming }) => {
  const [activeTab, setActiveTab] = useState<'preview' | 'code'>('preview');
  const [copyButtonText, setCopyButtonText] = useState('Copy');
  const [previewMode, setPreviewMode] = useState<PreviewMode>('desktop');
  const [theme, setTheme] = useState<Theme>('dark');

  const handleDownload = () => {
    if (isStreaming) return;
    const blob = new Blob([content], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'index.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
  const handleCopyCode = () => {
    navigator.clipboard.writeText(content);
    setCopyButtonText('Copied!');
    setTimeout(() => setCopyButtonText('Copy'), 2000);
  };
  
  const themedContent = useMemo(() => {
    if (!content || !content.includes('</head>')) {
        return content;
    }
    const themeStyle = `
<style>
  body {
    transition: background-color 0.3s ease, color 0.3s ease;
    background-color: ${theme === 'dark' ? '#111827' : '#ffffff'} !important;
    color: ${theme === 'dark' ? '#f9fafb' : '#1f2937'} !important;
  }
</style>
    `;
    return content.replace('</head>', `${themeStyle}</head>`);
  }, [content, theme]);

  const previewWidths: Record<PreviewMode, string> = {
    desktop: '100%',
    tablet: '768px',
    mobile: '375px',
  };

  const ResponsiveControlButton: React.FC<{mode: PreviewMode, children: React.ReactNode, title: string}> = ({ mode, children, title }) => (
    <button
      onClick={() => setPreviewMode(mode)}
      title={title}
      aria-pressed={previewMode === mode}
      className={`p-2 rounded-md transition-colors ${previewMode === mode ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-700/50'}`}
    >
      {children}
    </button>
  );

  const ThemeControlButton: React.FC<{mode: Theme, children: React.ReactNode, title: string}> = ({ mode, children, title }) => (
    <button
        onClick={() => setTheme(mode)}
        title={title}
        aria-pressed={theme === mode}
        className={`p-2 rounded-md transition-colors ${theme === mode ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-700/50'}`}
    >
        {children}
    </button>
  );

  return (
    <div className="w-full h-full flex flex-col bg-black">
      {/* Header with all controls */}
      <header className="flex-shrink-0 w-full bg-[#1F242F]/95 border-b border-gray-700 backdrop-blur-sm z-20 p-2">
        <div className="flex items-center justify-between w-full max-w-[95rem] mx-auto">
          
          <div className="flex-1 flex justify-start">
            <button onClick={onReset} className="px-4 py-2 bg-gray-700/50 rounded-lg hover:bg-gray-600/50 transition-colors disabled:opacity-50 text-sm font-semibold" disabled={isStreaming}>
              ✨ Build New
            </button>
          </div>

          <div className="flex-1 flex justify-center items-center gap-6">
            <div className="flex items-center gap-2 p-1 bg-gray-900/50 rounded-lg" role="tablist" aria-label="Result View">
               <button 
                  id="preview-tab"
                  role="tab"
                  aria-selected={activeTab === 'preview'}
                  aria-controls="preview-panel"
                  onClick={() => setActiveTab('preview')}
                  className={`px-3 py-1 rounded-md text-sm font-semibold transition-colors ${activeTab === 'preview' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-700'}`}>
                  Preview
              </button>
              <button 
                  id="code-tab"
                  role="tab"
                  aria-selected={activeTab === 'code'}
                  aria-controls="code-panel"
                  onClick={() => setActiveTab('code')}
                  className={`px-3 py-1 rounded-md text-sm font-semibold transition-colors ${activeTab === 'code' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-700'}`}>
                  Code
              </button>
            </div>
            
            {activeTab === 'preview' && (
              <div className="flex items-center gap-1 p-1 bg-gray-900/50 rounded-lg">
                <ResponsiveControlButton mode="desktop" title="Desktop View">
                  <DesktopIcon className="w-5 h-5" />
                </ResponsiveControlButton>
                <ResponsiveControlButton mode="tablet" title="Tablet View">
                  <TabletIcon className="w-5 h-5" />
                </ResponsiveControlButton>
                <ResponsiveControlButton mode="mobile" title="Mobile View">
                  <MobileIcon className="w-5 h-5" />
                </ResponsiveControlButton>
                <div className="w-[1px] h-5 bg-gray-700 mx-1"></div>
                <ThemeControlButton mode="light" title="Light Theme">
                    <SunIcon className="w-5 h-5" />
                </ThemeControlButton>
                <ThemeControlButton mode="dark" title="Dark Theme">
                    <MoonIcon className="w-5 h-5" />
                </ThemeControlButton>
              </div>
            )}
          </div>

          <div className="flex-1 flex justify-end items-center gap-3">
             <button onClick={handleDownload} disabled={isStreaming} title="Download HTML" className="inline-flex items-center gap-2 px-3 py-2 text-sm bg-gray-700/80 border border-gray-600 rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                <DownloadIcon className="w-4 h-4" />
                Download
            </button>
            <button title="Push to GitHub (coming soon)" className="inline-flex items-center gap-2 px-3 py-2 text-sm bg-gray-700/80 border border-gray-600 rounded-lg hover:bg-gray-700 transition-colors opacity-50 cursor-not-allowed">
                <GitHubIcon className="w-4 h-4" />
                <span>GitHub</span>
            </button>
            <button title="Deploy to Vercel (coming soon)" className="inline-flex items-center gap-2 px-3 py-2 text-sm bg-black border border-gray-600 rounded-lg hover:bg-gray-900 transition-colors opacity-50 cursor-not-allowed">
                <VercelIcon className="w-4 h-4" />
                Deploy
            </button>
          </div>

        </div>
      </header>
      
      {/* Content Area */}
      <main className="flex-grow relative bg-gray-900/30 overflow-hidden">
        <div 
            id="preview-panel"
            role="tabpanel"
            aria-labelledby="preview-tab"
            className={`w-full h-full justify-center items-center overflow-auto ${activeTab === 'preview' ? 'flex' : 'hidden'}`}
            style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.05) 1px, transparent 1px)', backgroundSize: '1rem 1rem'}}>
            {isStreaming ? (
                <div className="w-full h-full flex items-center justify-center bg-gray-800/50">
                    <div className="text-center p-4">
                        <LoadingSpinnerIcon className="w-8 h-8 mx-auto mb-4 text-blue-400" />
                        <p className="font-semibold text-lg">Generating Live Preview...</p>
                        <p className="text-sm text-gray-400">The preview will appear here once the code is fully generated.</p>
                    </div>
                </div>
            ) : (
                <div className="p-4 w-full h-full flex justify-center items-center">
                    <div 
                        className="mx-auto flex-shrink-0 shadow-2xl rounded-lg"
                        style={{ 
                            width: previewWidths[previewMode], 
                            height: '100%',
                            transition: 'width 300ms ease-in-out',
                        }}
                    >
                        <iframe
                            srcDoc={themedContent}
                            title="Website Preview"
                            className="w-full h-full bg-white rounded-lg border-2 border-gray-600"
                            sandbox="allow-scripts"
                        />
                    </div>
                </div>
            )}
        </div>
        <div 
            id="code-panel"
            role="tabpanel"
            aria-labelledby="code-tab"
            className={`w-full h-full ${activeTab === 'code' ? 'block' : 'hidden'}`}>
            <div className="relative w-full h-full">
                <button onClick={handleCopyCode} className="absolute top-3 right-3 px-3 py-1 text-xs bg-gray-800 rounded-md hover:bg-gray-900 transition-colors z-10">
                    {copyButtonText}
                </button>
                <pre className="w-full h-full overflow-auto bg-[#0d1117] p-4">
                    <code className="text-sm text-white whitespace-pre-wrap font-mono">
                        {content}
                    </code>
                </pre>
            </div>
        </div>
      </main>
    </div>
  );
};