import { useRefinery } from '../context/RefineryContext';

export default function ContextStep() {
  const { contextData, setContextData, handleExport, setStep } = useRefinery();

  const inputStyle = { width: '100%', padding: '12px', marginBottom: '15px', borderRadius: '8px', border: '1px solid #ced4da', boxSizing: 'border-box' };

  return (
    <div style={{ animation: 'fadeIn 0.5s' }}>
      <h2>Context Layer Enrichment</h2>
      <p style={{ color: '#6c757d', marginBottom: '25px' }}>Add descriptive metadata to the package before final export.</p>

      <label style={{ fontWeight: '600', fontSize: '13px', display: 'block', marginBottom: '5px', textTransform: 'uppercase', color: '#868e96' }}>Classification Tags</label>
      <input style={inputStyle} type="text" placeholder="e.g. finance, q1_report, sensitive" value={contextData.tags} onChange={e => setContextData({...contextData, tags: e.target.value})} />

      <label style={{ fontWeight: '600', fontSize: '13px', display: 'block', marginBottom: '5px', textTransform: 'uppercase', color: '#868e96' }}>Operator Name</label>
      <input style={inputStyle} type="text" placeholder="Full Name" value={contextData.reviewer} onChange={e => setContextData({...contextData, reviewer: e.target.value})} />

      <label style={{ fontWeight: '600', fontSize: '13px', display: 'block', marginBottom: '5px', textTransform: 'uppercase', color: '#868e96' }}>Package Description</label>
      <textarea style={{ ...inputStyle, height: '100px', resize: 'vertical' }} placeholder="Provide context about the data content..." value={contextData.description} onChange={e => setContextData({...contextData, description: e.target.value})} />

      <div style={{ textAlign: 'right', marginTop: '20px', borderTop: '1px solid #eee', paddingTop: '20px' }}>
        <button onClick={() => setStep(3)} style={{ padding: '12px 24px', marginRight: '10px', borderRadius: '8px', border: 'none', cursor: 'pointer', backgroundColor: '#f1f3f5' }}>Back</button>
        <button onClick={handleExport} style={{ padding: '12px 24px', backgroundColor: '#2b8a3e', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}>💾 Approve & Export JSON</button>
      </div>
    </div>
  );
}