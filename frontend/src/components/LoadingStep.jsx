export default function LoadingStep() {
  return (
    <div style={{ textAlign: 'center', padding: '50px 0' }}>
      <div style={{ fontSize: '48px', marginBottom: '20px', animation: 'spin 2s linear infinite' }}>⚙️</div>
      <style>{`
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
      <h2>Processing in Refinery...</h2>
      <p style={{ color: '#6c757d' }}>Analyzing magic numbers, scanning for PII and EXIF metadata.</p>
    </div>
  );
}