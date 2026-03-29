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
      const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const response = await fetch(`${apiBase}/api/v1/refinery/upload`, {
        method: 'POST',
        body: formData,
      });
      
      const data = await response.json();
      console.log("Backend Response:", data);

      if (data.status === 'error' || (data.extracted_data && data.extracted_data.status === 'error')) {
        const msg = data.message || data.extracted_data?.message || "Security Policy Violation";
        setError(msg);
        setStep(1); 
      } else {
        setResult(data);
        setStep(3); 
      }
    } catch (err) {
      setError("Network error: Refinery server is unreachable.");
      setStep(1);
    }
  };

 
  const proceedToSuccess = () => {
    setStep(5);
  };

  const resetFlow = () => {
    setFile(null); 
    setResult(null); 
    setError(null);
    setContextData({ tags: '', reviewer: '', description: '' });
    setStep(1);
  };

  return (
    <RefineryContext.Provider value={{
      step, setStep, file, result, error, contextData, setContextData,
      processFile, proceedToSuccess, resetFlow, theme, toggleTheme, setError
    }}>
      {children}
    </RefineryContext.Provider>
  );
}