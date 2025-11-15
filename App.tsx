import React, { useState } from 'react';
import { PromptInput } from './components/PromptInput';
import { ResultDisplay } from './components/ResultDisplay';
import { GoogleGenAI } from "@google/genai";
import { FigmaIcon } from './components/icons';

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isFigmaImport, setIsFigmaImport] = useState(false);

  const handleBuild = async (inputValue: string) => {
    setIsLoading(true);
    setError(null);

    if (!inputValue.trim()) {
      setError(isFigmaImport ? "Please enter a Figma URL." : "Please enter a description for the website you want to build.");
      setIsLoading(false);
      return;
    }

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const figmaPrompt = `You are an expert web developer specializing in converting Figma designs into code. A user has provided the following Figma URL: "${inputValue}". 
      
      Your task is to generate a complete, single HTML file that is a pixel-perfect replica of the design.
      
      Requirements:
      - The HTML must be self-contained. All CSS must be included inside a <style> tag in the <head>. Do not use external CSS files or import external fonts (use common system fonts).
      - Use a modern design aesthetic. Employ CSS Flexbox or Grid for layout to ensure responsiveness.
      - The page must be responsive and look great on both desktop and mobile devices. Use media queries for fluid adjustments.
      - Use placeholder text (Lorem Ipsum) and placeholder images from a service like https://placehold.co/ (e.g., https://placehold.co/600x400).
      - The final output must ONLY be the HTML code, starting with <!DOCTYPE html> and ending with </html>. Do not include any explanations, comments, or markdown formatting like \`\`\`html before or after the code.`;

      const textPrompt = `Generate a complete, single HTML file for a beautiful, modern landing page based on the following description: "${inputValue}".
      
      Requirements:
      - The HTML must be self-contained. All CSS must be included inside a <style> tag in the <head>. Do not use external CSS files or import external fonts (use common system fonts).
      - Use a modern design aesthetic. Employ CSS Flexbox or Grid for layout to ensure responsiveness.
      - The page must be responsive and look great on both desktop and mobile devices. Use media queries for fluid adjustments.
      - Use placeholder text (Lorem Ipsum) and placeholder images from a service like https://placehold.co/ (e.g., https://placehold.co/600x400).
      - The final output must ONLY be the HTML code, starting with <!DOCTYPE html> and ending with </html>. Do not include any explanations, comments, or markdown formatting like \`\`\`html before or after the code.`;

      const fullPrompt = isFigmaImport ? figmaPrompt : textPrompt;
      
      const responseStream = await ai.models.generateContentStream({
        model: 'gemini-2.5-flash',
        contents: fullPrompt,
      });

      setIsLoading(false);
      setGeneratedContent('');
      setIsStreaming(true);

      let accumulatedText = "";
      for await (const chunk of responseStream) {
        const chunkText = chunk.text;
        if (chunkText) {
          accumulatedText += chunkText;
          setGeneratedContent(accumulatedText.replace(/^```html\s*|```$/g, '').trim());
        }
      }

      setIsStreaming(false);

    } catch (e) {
      console.error(e);
      setError("An error occurred while building your website. Please check the console and try again.");
      setGeneratedContent(null);
      setIsLoading(false);
      setIsStreaming(false);
    }
  };

  const handleReset = () => {
    setGeneratedContent(null);
    setError(null);
    setIsStreaming(false);
  };

  return (
    <div className="relative min-h-screen w-full bg-black text-white overflow-hidden flex flex-col">
      <div className={`relative z-10 flex flex-col ${generatedContent !== null ? 'h-screen' : 'items-center flex-grow'} w-full`}>
        {generatedContent !== null ? (
          <ResultDisplay content={generatedContent} onReset={handleReset} isStreaming={isStreaming} />
        ) : (
          <main className="flex flex-col items-center justify-center text-center w-full max-w-4xl px-4 flex-grow">
            <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-white leading-tight mt-20">
              {isFigmaImport ? (
                <>Import your design from <span className="text-blue-400 italic font-serif">Figma</span></>
              ) : (
                <>ruka <span className="text-blue-400 italic font-serif">AI</span></>
              )}
            </h1>
            <p className="mt-4 text-lg text-gray-400 max-w-2xl">
              {isFigmaImport
                ? "Paste your Figma URL to generate a pixel-perfect website."
                : "Create stunning apps & websites by chatting with AI."}
            </p>
            <PromptInput onBuild={handleBuild} isLoading={isLoading} isFigmaImport={isFigmaImport} />
            {error && <p className="mt-4 text-red-400 animate-pulse">{error}</p>}
             <div className="mt-8">
              {isFigmaImport ? (
                <p className="text-sm text-gray-500">
                  or{' '}
                  <button onClick={() => setIsFigmaImport(false)} className="font-semibold text-blue-400 hover:underline">
                    describe your website with text
                  </button>
                </p>
              ) : (
                <div className="flex items-center justify-center gap-4 text-gray-500 text-sm">
                  or import from
                  <button 
                    onClick={() => setIsFigmaImport(true)} 
                    className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#1F242F]/80 border border-gray-700 rounded-lg hover:bg-gray-800 transition-colors text-gray-300"
                  >
                    <FigmaIcon className="w-4 h-4" />
                    Figma
                  </button>
                </div>
              )}
            </div>
          </main>
        )}
        <footer className="py-8 text-sm text-gray-600 shrink-0">
          {/* Optional footer content */}
        </footer>
      </div>
    </div>
  );
};

export default App;