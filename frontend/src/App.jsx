import { RefineryProvider, useRefinery } from './context/RefineryContext';
import UploadStep from './components/UploadStep';
import LoadingStep from './components/LoadingStep';
import ResultStep from './components/ResultStep';
import ContextStep from './components/ContextStep';
import SuccessStep from './components/SuccessStep';
import SecurityModal from './components/SecurityModal'; 

function Wizard() {
  const { step, theme, toggleTheme } = useRefinery();

  const styles = {
    card: {
      maxWidth: '800px', margin: '50px auto', backgroundColor: 'var(--bg-card)',
      padding: '40px', borderRadius: '16px', border: '1px solid var(--border-color)',
      boxShadow: theme === 'dark' ? '0 10px 40px rgba(0,0,0,0.6)' : '0 10px 30px rgba(0,0,0,0.05)',
      position: 'relative'
    },  
    themeBtn: {
      position: 'absolute', top: '20px', right: '20px', padding: '8px 12px',
      borderRadius: '20px', cursor: 'pointer', border: '1px solid var(--border-color)',
      backgroundColor: 'var(--bg-app)', color: 'var(--text-primary)'
    }
  };

  return (
    <div style={{ minHeight: '100vh', padding: '20px' }}>
      
      <SecurityModal /> 

      <div style={styles.card}>
        <button onClick={toggleTheme} style={styles.themeBtn}>
          {theme === 'light' ? '🌙' : '☀️'}
        </button>

        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h1 style={{ margin: 0, color: 'var(--text-primary)' }}>The Data Refinery 🎛️</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '5px' }}>
            Secure Gateway & Data Standardization
          </p>
        </div>

        {step === 1 && <UploadStep />}
        {step === 2 && <LoadingStep />}
        {step === 3 && <ResultStep />}
        {step === 4 && <ContextStep />}
        {step === 5 && <SuccessStep />}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <RefineryProvider>
      <Wizard />
    </RefineryProvider>
  );
}