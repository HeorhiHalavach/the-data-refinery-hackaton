import { RefineryProvider, useRefinery } from './context/RefineryContext';
import UploadStep from './components/UploadStep';
import LoadingStep from './components/LoadingStep.jsx';
import ResultStep from './components/ResultStep';
import ContextStep from './components/ContextStep';
import SuccessStep from './components/SuccessStep';

function Wizard() {
  const { step } = useRefinery();

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8f9fa', padding: '20px', fontFamily: 'sans-serif' }}>
      <div style={{ maxWidth: '800px', margin: '50px auto', backgroundColor: '#fff', padding: '40px', borderRadius: '16px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }}>
        
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h1 style={{ margin: 0 }}>The Data Refinery 🎛️</h1>
          <p style={{ color: '#6c757d', marginTop: '5px' }}>Secure Gateway & Data Standardization</p>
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