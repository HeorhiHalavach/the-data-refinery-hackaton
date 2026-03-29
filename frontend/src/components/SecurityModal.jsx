import { useRefinery } from '../context/RefineryContext';

export default function SecurityModal() {
  const { error, resetFlow } = useRefinery();

  if (!error) return null;

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
      backgroundColor: 'rgba(0,0,0,0.85)', display: 'flex',
      alignItems: 'center', justifyContent: 'center', zIndex: 9999,
      backdropFilter: 'blur(5px)', animation: 'fadeIn 0.3s'
    }}>
      <div style={{
        backgroundColor: 'var(--bg-card)', padding: '40px', borderRadius: '16px',
        maxWidth: '500px', width: '90%', textAlign: 'center',
        border: '2px solid var(--error-border)', boxShadow: '0 20px 50px rgba(0,0,0,0.5)'
      }}>
        <div style={{ fontSize: '70px', marginBottom: '20px' }}>⚠️</div>
        <h2 style={{ color: 'var(--error-text)', marginBottom: '15px' }}>Malware Blocked!</h2>
        
        <div style={{ 
          backgroundColor: 'var(--error-bg)', padding: '15px', 
          borderRadius: '8px', border: '1px solid var(--error-border)',
          marginBottom: '25px', textAlign: 'left'
        }}>
          <p style={{ color: 'var(--error-text)', fontSize: '14px', margin: 0, fontFamily: 'monospace' }}>
            {error}
          </p>
        </div>

        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '30px' }}>
          The refinery detected a prohibited file structure (Executable). 
          The connection was terminated to protect the internal network.
        </p>

        <button 
          onClick={resetFlow} 
          style={{ 
            width: '100%', padding: '14px', backgroundColor: 'var(--error-text)',
            color: 'white', border: 'none', borderRadius: '10px',
            fontWeight: 'bold', cursor: 'pointer', fontSize: '16px'
          }}
        >
          I Understand, Clear Session
        </button>
      </div>
    </div>
  );
}