import { createContext, useState, useContext, useEffect } from 'react';

const RefineryContext = createContext();

export function useRefinery() {
  return useContext(RefineryContext);
}

export function RefineryProvider({ children }) {
  const [step, setStep] = useState(1);
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [contextData, setContextData] = useState({ tags: '', reviewer: '', description: '' });
  const [theme, setTheme] = useState(localStorage.getItem('refineryTheme') || 'light');

  useEffect(() => {
    document.body.className = theme === 'dark' ? 'dark-mode' : 'light-mode';
    localStorage.setItem('refineryTheme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const processFile = async (selectedFile) => {
    setFile(selectedFile);
    setStep(2);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await fetch('http://localhost:8000/api/v1/refinery/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      console.log("Received from backend:", data);

      if (data.extracted_data && data.extracted_data.status === 'error') {
        setError(data.extracted_data.message || "Security threat detected!");
      } else {
        setResult(data);
      }
    } catch (err) {
      setError("Server connection failed.");
    } finally {
      setStep(3);
    }
  };

  const handleExport = () => {
    const finalJSON = {
      ...result,
      operator_context: {
        tags: contextData.tags.split(',').map(tag => tag.trim()).filter(t => t),
        reviewed_by: contextData.reviewer,
        description: contextData.description,
        timestamp: new Date().toISOString()
      }
    };

    const blob = new Blob([JSON.stringify(finalJSON, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Refined_${file?.name || 'data'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStep(5);
  };

  const resetFlow = () => {
    setFile(null); setResult(null); setError(null);
    setContextData({ tags: '', reviewer: '', description: '' });
    setStep(1);
  };

  return (
    <RefineryContext.Provider value={{
      step, setStep, file, result, error, contextData, setContextData,
      processFile, handleExport, resetFlow, theme, toggleTheme
    }}>
      {children}
    </RefineryContext.Provider>
  );
}