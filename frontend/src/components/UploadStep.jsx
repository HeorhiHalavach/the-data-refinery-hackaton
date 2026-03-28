import { useState, useRef } from 'react';
import { useRefinery } from '../context/RefineryContext';

export default function UploadStep() {
  const { processFile } = useRefinery();

  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div style={{ textAlign: 'center', animation: 'fadeIn 0.5s' }}>
      <h2 style={{ fontSize: '24px', marginBottom: '10px' }}>Sanitize Your Data</h2>
      <p style={{ color: '#6c757d', marginBottom: '30px' }}>
        Upload documents or images to remove sensitive PII and hidden metadata.
      </p>
      
      <div 
        onDragEnter={handleDrag} 
        onDragLeave={handleDrag} 
        onDragOver={handleDrag} 
        onDrop={handleDrop}
        onClick={() => inputRef.current.click()}
        style={{
          border: `2px dashed ${dragActive ? '#007aff' : '#dee2e6'}`,
          backgroundColor: dragActive ? '#f0f7ff' : '#fafafa',
          borderRadius: '16px',
          padding: '60px 20px',
          cursor: 'pointer',
          transition: 'all 0.2s ease-in-out',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <input 
          ref={inputRef} 
          type="file" 
          onChange={handleChange} 
          style={{ display: 'none' }} 
          accept=".pdf,.txt,.md,.csv,.jpg,.jpeg,.png,.svg"
        />
        
        <div style={{ fontSize: '56px', marginBottom: '20px' }}>📂</div>
        <h3 style={{ margin: '0 0 10px 0', color: '#333' }}>
          Drag & drop file here
        </h3>
        <p style={{ margin: 0, color: '#999', fontSize: '14px' }}>
          or click to browse from your computer
        </p>
        
        <div style={{ marginTop: '25px', display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
          {['PDF', 'TXT', 'CSV', 'IMG', 'SVG'].map(tag => (
            <span key={tag} style={{ fontSize: '11px', fontWeight: 'bold', backgroundColor: '#eee', padding: '4px 8px', borderRadius: '4px', color: '#666' }}>
              {tag}
            </span>
          ))}
        </div>
      </div>

      <p style={{ marginTop: '20px', fontSize: '13px', color: '#adb5bd' }}>
        Maximum file size: 10MB. All processing is secure and logged.
      </p>
    </div>
  );
}