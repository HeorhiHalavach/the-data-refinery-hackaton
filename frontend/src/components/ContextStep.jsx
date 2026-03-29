import { useRefinery } from '../context/RefineryContext';

export default function ContextStep() {
  const { contextData, setContextData, handleExport, setStep } = useRefinery();

  const inputStyle = { 
    width: '100%', 
    padding: '12px', 
    marginBottom: '15px', 
    borderRadius: '8px', 
    border: '1px solid var(--border-color)', 
    backgroundColor: 'var(--bg-app)', 
    color: 'var(--text-primary)',
    boxSizing: 'border-box',
    outline: 'none',
    transition: 'border-color 0.2s'
  };

  const labelStyle = { 
    fontWeight: '600', 
    fontSize: '11px', 
    display: 'block', 
    marginBottom: '5px', 
    textTransform: 'uppercase', 
    color: 'var(--text-secondary)',
    letterSpacing: '0.5px'
  };

  return (
    <div style={{ animation: 'fadeIn 0.5s' }}>
      <h2 style={{ color: 'var(--text-primary)' }}>Context Layer Enrichment</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '25px', fontSize: '14px' }}>
        Add descriptive metadata to the package before final export.
      </p>

      <label style={labelStyle}>Classification Tags</label>
      <input 
        style={inputStyle} 
        type="text" 
        placeholder="e.g. finance, q1_report, sensitive" 
        value={contextData.tags} 
        onChange={e => setContextData({...contextData, tags: e.target.value})} 
      />

      <label style={labelStyle}>Operator Name</label>
      <input 
        style={inputStyle} 
        type="text" 
        placeholder="Full Name" 
        value={contextData.reviewer} 
        onChange={e => setContextData({...contextData, reviewer: e.target.value})} 
      />

      <label style={labelStyle}>Package Description</label>
      <textarea 
        style={{ ...inputStyle, height: '100px', resize: 'vertical' }} 
        placeholder="Provide context about the data content..." 
        value={contextData.description} 
        onChange={e => setContextData({...contextData, description: e.target.value})} 
      />

      <div style={{ 
        textAlign: 'right', 
        marginTop: '20px', 
        borderTop: '1px solid var(--border-color)', 
        paddingTop: '20px' 
      }}>
        <button 
          onClick={() => setStep(3)} 
          style={{ 
            padding: '12px 24px', 
            marginRight: '10px', 
            borderRadius: '8px', 
            border: '1px solid var(--border-color)', 
            cursor: 'pointer', 
            backgroundColor: 'transparent',
            color: 'var(--text-secondary)'
          }}
        >
          Back
        </button>
        <button 
          onClick={() => setStep(5)}
          style={{ 
            padding: '12px 24px', 
            backgroundColor: 'var(--safe-border)',
            color: 'white', 
            border: 'none', 
            borderRadius: '8px', 
            fontWeight: '600', 
            cursor: 'pointer' 
          }}
        >
           Approve & Export JSON
        </button>
      </div>
    </div>
  );
}