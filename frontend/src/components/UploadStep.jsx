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
    if (e.dataTransfer.files?.[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files?.[0]) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div style={{ textAlign: 'center', animation: 'fadeIn 0.5s' }}>
      <h2 style={{ fontSize: '24px', marginBottom: '10px', color: 'var(--text-primary)' }}>Sanitize Your Data</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '30px' }}>
        Upload documents or images to remove sensitive PII and hidden metadata.
      </p>
      
      <div 
        onDragEnter={handleDrag} 
        onDragLeave={handleDrag} 
        onDragOver={handleDrag} 
        onDrop={handleDrop}
        onClick={() => inputRef.current.click()}
        style={{
          border: `2px dashed ${dragActive ? 'var(--accent-color)' : 'var(--border-color)'}`,
          backgroundColor: dragActive ? 'rgba(0,122,255,0.05)' : 'var(--bg-app)',
          color: dragActive ? 'var(--accent-color)' : 'var(--text-secondary)',
          borderRadius: '16px',
          padding: '60px 20px',
          cursor: 'pointer',
          transition: 'all 0.3s ease',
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
          accept=".pdf,.txt,.md,.csv,.jpg,.jpeg,.png"
        />
        
        <div style={{ fontSize: '56px', marginBottom: '20px', opacity: dragActive ? 1 : 0.7 }}>📂</div>
        <h3 style={{ margin: '0 0 10px 0', color: dragActive ? 'var(--accent-color)' : 'var(--text-primary)' }}>
          Drag & drop file here
        </h3>
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '14px' }}>
          or click to browse from your computer
        </p>
        
        <div style={{ marginTop: '25px', display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
          {['PDF', 'TXT', 'CSV' , 'MD' , 'SVG' ,'JPG' , 'JPEG' , 'PNG' ].map(tag => (
            <span key={tag} style={{ fontSize: '11px', fontWeight: 'bold', backgroundColor: 'var(--border-color)', padding: '4px 8px', borderRadius: '4px', color: 'var(--text-secondary)' }}>
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}