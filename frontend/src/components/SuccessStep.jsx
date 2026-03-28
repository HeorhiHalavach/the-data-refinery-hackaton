import { useRefinery } from '../context/RefineryContext';

export default function SuccessStep() {
  const { resetFlow } = useRefinery();

  return (
    <div style={{ textAlign: 'center', padding: '40px 0', animation: 'fadeIn 0.5s' }}>
      <div style={{ fontSize: '80px', marginBottom: '20px' }}>🎉</div>
      <h2>Data Package Exported!</h2>
      <p style={{ color: '#6c757d', marginBottom: '30px', fontSize: '18px' }}>Standardized JSON has been generated and downloaded.</p>
      <button onClick={resetFlow} style={{ padding: '16px 32px', backgroundColor: '#007aff', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 'bold', fontSize: '16px', cursor: 'pointer' }}>
        Process Another File
      </button>
    </div>
  );
}