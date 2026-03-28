import { useRefinery } from '../context/RefineryContext';

export default function ResultStep() {
  const { result, error, setStep, resetFlow } = useRefinery();

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '30px 0' }}>
        <div style={{ fontSize: '64px', marginBottom: '20px' }}>🛑</div>
        <h3 style={{ color: '#c92a2a' }}>Security Threat Blocked!</h3>
        <p style={{ backgroundColor: '#fff5f5', padding: '20px', borderRadius: '8px', color: '#495057', border: '1px solid #ffc9c9' }}>
          {error}
        </p>
        <button onClick={resetFlow} style={{ marginTop: '20px', padding: '12px 24px', cursor: 'pointer', borderRadius: '8px', border: '1px solid #ced4da', backgroundColor: '#fff' }}>
          Try Another File
        </button>
      </div>
    );
  }

  return (
    <div style={{ animation: 'fadeIn 0.5s' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h2 style={{ margin: 0 }}>Inspection Results</h2>
        <span style={{ padding: '6px 12px', borderRadius: '20px', fontSize: '14px', fontWeight: 'bold', backgroundColor: '#d3f9d8', color: '#2b8a3e' }}>
          ✅ Safe to Proceed
        </span>
      </div>
      
      <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
        <div style={{ flex: 1, padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px', borderLeft: '4px solid #adb5bd' }}>
          <h4 style={{ margin: '0 0 10px 0', color: '#495057' }}>Original File</h4>
          <p style={{ fontSize: '14px', margin: '5px 0' }}><strong>Name:</strong> {result?.filename}</p>
          <p style={{ fontSize: '14px', margin: '5px 0' }}><strong>Extension:</strong> {result?.security_scan?.provided_extension}</p>
        </div>
        
        <div style={{ flex: 1, padding: '20px', backgroundColor: '#f4fbf7', borderRadius: '8px', borderLeft: '4px solid #40c057' }}>
          <h4 style={{ margin: '0 0 10px 0', color: '#2b8a3e' }}>Sanitized Output</h4>
          <p style={{ fontSize: '14px', margin: '5px 0' }}><strong>Verified Type:</strong> {result?.security_scan?.actual_type}</p>
          <p style={{ fontSize: '14px', margin: '5px 0' }}><strong>Hygiene:</strong> PII & EXIF Removed</p>
        </div>
      </div>

      <div style={{ textAlign: 'right', borderTop: '1px solid #eee', paddingTop: '20px' }}>
        <button onClick={resetFlow} style={{ padding: '12px 24px', marginRight: '10px', borderRadius: '8px', border: 'none', cursor: 'pointer', backgroundColor: '#f1f3f5' }}>Cancel</button>
        <button onClick={() => setStep(4)} style={{ padding: '12px 24px', backgroundColor: '#007aff', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}>Continue to Context ➔</button>
      </div>
    </div>
  );
}