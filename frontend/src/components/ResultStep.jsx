import { useRefinery } from '../context/RefineryContext';

export default function ResultStep() {
  const { result, error, setStep, resetFlow } = useRefinery();

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '30px 0', animation: 'fadeIn 0.5s' }}>
        <div style={{ fontSize: '64px', marginBottom: '20px' }}>🛑</div>
        <h3 style={{ color: 'var(--error-text)' }}>Security Threat Blocked!</h3>
        <p style={{ 
          backgroundColor: 'var(--error-bg)', 
          padding: '20px', 
          borderRadius: '8px', 
          color: 'var(--error-text)', 
          border: '1px solid var(--error-border)',
          lineHeight: '1.5'
        }}>
          {error}
        </p>
        <button 
          onClick={resetFlow} 
          style={{ 
            marginTop: '20px', 
            padding: '12px 24px', 
            cursor: 'pointer', 
            borderRadius: '8px', 
            border: '1px solid var(--border-color)', 
            backgroundColor: 'var(--bg-card)',
            color: 'var(--text-primary)',
            transition: 'all 0.2s'
          }}
        >
          Try Another File
        </button>
      </div>
    );
  }

  // Функция для безопасного рендера контента (чтобы не было ошибки с объектами)
  const renderContent = (content) => {
    if (!content) return null;
    
    // Если это массив (например, распарсенный CSV)
    if (Array.isArray(content)) {
      return content.map(row => Object.values(row).join(', ')).join('\n');
    }
    
    // Если это какой-то другой объект, превращаем в строку, чтобы React не падал
    if (typeof content === 'object') {
      return JSON.stringify(content, null, 2);
    }
    
    return content;
  };

  return (
    <div style={{ animation: 'fadeIn 0.5s' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h2 style={{ margin: 0, color: 'var(--text-primary)' }}>Inspection Results</h2>
        <span style={{ 
          padding: '6px 12px', 
          borderRadius: '20px', 
          fontSize: '14px', 
          fontWeight: 'bold', 
          backgroundColor: 'var(--safe-bg)', 
          color: 'var(--safe-text)',
          border: '1px solid var(--safe-border)'
        }}>
          ✅ Safe to Proceed
        </span>
      </div>
      
      <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
        <div style={{ 
          flex: 1, 
          padding: '20px', 
          backgroundColor: 'var(--bg-app)', 
          borderRadius: '8px', 
          border: '1px solid var(--border-color)',
          borderLeft: '4px solid var(--text-secondary)' 
        }}>
          <h4 style={{ margin: '0 0 10px 0', color: 'var(--text-primary)' }}>Original File</h4>
          <p style={{ fontSize: '14px', margin: '5px 0', color: 'var(--text-primary)' }}>
            <strong>Name:</strong> {result?.metadata?.original_filename || 'N/A'}
          </p>
          <p style={{ fontSize: '14px', margin: '5px 0', color: 'var(--text-secondary)' }}>
            <strong>Type:</strong> {result?.metadata?.content_type || 'N/A'}
          </p>
        </div>
        
        <div style={{ 
          flex: 1, 
          padding: '20px', 
          backgroundColor: 'var(--safe-bg)', 
          borderRadius: '8px', 
          border: '1px solid var(--safe-border)',
          borderLeft: '4px solid var(--safe-border)' 
        }}>
          <h4 style={{ margin: '0 0 10px 0', color: 'var(--safe-text)' }}>Sanitized Output</h4>
          <p style={{ fontSize: '14px', margin: '5px 0', color: 'var(--safe-text)' }}>
            <strong>Verified Type:</strong> {result?.extracted_data?.type || 'N/A'}
          </p>
          <p style={{ fontSize: '14px', margin: '5px 0', color: 'var(--safe-text)', opacity: 0.8 }}>
            <strong>Hygiene:</strong> PII & EXIF Removed
          </p>
        </div>
      </div>

      {result?.extracted_data?.content && (
        <div style={{ marginBottom: '30px' }}>
          <h4 style={{ color: 'var(--text-primary)', marginBottom: '10px' }}>Extracted Content Preview:</h4>
          <div style={{ 
            backgroundColor: 'var(--bg-app)', 
            padding: '15px', 
            borderRadius: '8px', 
            maxHeight: '150px', 
            overflowY: 'auto',
            fontSize: '13px',
            fontFamily: 'monospace',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-color)',
            whiteSpace: 'pre-wrap'
          }}>
            {renderContent(result.extracted_data.content)}
          </div>
        </div>
      )}

      <div style={{ 
        textAlign: 'right', 
        borderTop: '1px solid var(--border-color)', 
        paddingTop: '20px' 
      }}>
        <button 
          onClick={resetFlow} 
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
          Cancel
        </button>
        <button 
          onClick={() => setStep(4)} 
          style={{ 
            padding: '12px 24px', 
            backgroundColor: 'var(--accent-color)', 
            color: 'white', 
            border: 'none', 
            borderRadius: '8px', 
            fontWeight: '600', 
            cursor: 'pointer' 
          }}
        >
          Continue to Context ➔
        </button>
      </div>
    </div>
  );
}