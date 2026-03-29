import { useRefinery } from '../context/RefineryContext';

export default function SuccessStep() {
  const { result, contextData, resetFlow } = useRefinery();

  // Формируем финальный объект для превью и скачивания
  const finalJson = {
    ...result,
    operator_context: {
      tags: contextData.tags.split(',').map(tag => tag.trim()).filter(t => t),
      reviewed_by: contextData.reviewer,
      description: contextData.description,
      timestamp: new Date().toISOString()
    }
  };

  // Функция для скачивания (теперь вызывается по кнопке)
  const downloadJson = () => {
    const blob = new Blob([JSON.stringify(finalJson, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Refined_Data_${result?.metadata?.original_filename || 'export'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ textAlign: 'center', padding: '20px 0', animation: 'fadeIn 0.5s' }}>
      <div style={{ fontSize: '60px', marginBottom: '10px' }}>🎉</div>
      <h2 style={{ color: 'var(--text-primary)' }}>Package Ready!</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>
        Review your standardized data before saving.
      </p>

      {/* Блок превью JSON */}
      <div style={{ marginBottom: '30px', textAlign: 'left' }}>
        <label style={{ 
          fontSize: '11px', 
          fontWeight: 'bold', 
          textTransform: 'uppercase', 
          color: 'var(--text-secondary)',
          display: 'block',
          marginBottom: '8px'
        }}>
          Final JSON Preview:
        </label>
        <div style={{ 
          backgroundColor: 'var(--bg-app)', 
          padding: '15px', 
          borderRadius: '12px', 
          maxHeight: '250px', 
          overflowY: 'auto',
          fontSize: '12px',
          fontFamily: 'monospace',
          color: 'var(--safe-text)', // Сделаем текст чуть зеленоватым, как "чистый" код
          border: '1px solid var(--border-color)',
          whiteSpace: 'pre-wrap'
        }}>
          {JSON.stringify(finalJson, null, 2)}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
        <button 
          onClick={resetFlow} 
          style={{ 
            padding: '14px 24px', 
            backgroundColor: 'transparent', 
            color: 'var(--text-secondary)', 
            border: '1px solid var(--border-color)', 
            borderRadius: '10px', 
            cursor: 'pointer',
            fontWeight: '600'
          }}
        >
          Start New
        </button>
        
        <button 
          onClick={downloadJson} 
          style={{ 
            padding: '14px 28px', 
            backgroundColor: 'var(--accent-color)', 
            color: 'white', 
            border: 'none', 
            borderRadius: '10px', 
            fontWeight: 'bold', 
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(0, 122, 255, 0.3)'
          }}
        >
          💾 Download JSON
        </button>
      </div>
    </div>
  );
}