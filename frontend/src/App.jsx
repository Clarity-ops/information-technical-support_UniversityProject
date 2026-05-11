import { useState, useEffect } from 'react';
import { useClassifier } from './hooks/useClassifier.js';
import { useForm } from './hooks/useForm.js';
import config from '../../config.json';
import './App.css';

export const App = () => {
  const [theme, setTheme] = useState(config.ui?.defaultTheme || 'light');
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [activeTab, setActiveTab] = useState('text');

  const { status, result, error, classify } = useClassifier(
    'http://localhost:3000',
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const handleThemeChange = (newTheme) => () => setTheme(newTheme);

  const validateForm = (values) => {
    const errors = {};
    if (activeTab === 'text') {
      if (!values.text.trim()) {
        errors.text = 'Введіть текст документа';
      } else if (values.text.length < 10) {
        errors.text = 'Текст занадто короткий для точного аналізу';
      }
    } else if (activeTab === 'file') {
      if (!file) {
        errors.file = 'Завантажте файл';
      }
    }
    return errors;
  };

  const { values, errors, handleChange, handleSubmit } = useForm({
    initialValues: { text: '' },
    validate: validateForm,
    onSubmit: (formValues) => {
      if (activeTab === 'file' && file) {
        const formData = new FormData();
        formData.append('document', file);
        classify(formData);
      } else if (activeTab === 'text') {
        classify({ text: formValues.text });
      }
    },
  });

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      const name = droppedFile.name.toLowerCase();
      if (name.endsWith('.txt') || name.endsWith('.docx')) {
        setFile(droppedFile);
      } else {
        alert('Будь ласка, завантажте файл формату .txt або .docx');
      }
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
  };

  return (
    <div className="app-container">
      <header>
        <h1>Класифікатор документів v{config.app.version}</h1>
        <div className="theme-switcher">
          {(config.ui?.availableThemes || ['light', 'dark']).map((t) => (
            <button
              key={t}
              onClick={handleThemeChange(t)}
              className={theme === t ? 'active' : ''}
            >
              {t}
            </button>
          ))}
        </div>
      </header>

      <main>
        <div className="tabs">
          <button
            type="button"
            className={`tab-btn ${activeTab === 'text' ? 'active' : ''}`}
            onClick={() => setActiveTab('text')}
          >
            Введення тексту
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === 'file' ? 'active' : ''}`}
            onClick={() => setActiveTab('file')}
          >
            Завантаження файлу
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            {activeTab === 'text' && (
              <div className="text-input-section">
                <label htmlFor="text">
                  Введіть текст службового документа:
                </label>
                <textarea
                  id="text"
                  value={values.text}
                  onChange={handleChange('text')}
                  placeholder="Наприклад: Прошу надати мені щорічну основну відпустку..."
                  disabled={status === 'loading'}
                />
                {errors.text && (
                  <span className="error-text">{errors.text}</span>
                )}
              </div>
            )}

            {activeTab === 'file' && (
              <div className="file-input-section">
                <label>Завантажте документ:</label>
                <div
                  className={`drop-zone ${isDragging ? 'dragging' : ''} ${file ? 'has-file' : ''}`}
                  onDragEnter={handleDragEnter}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  {!file ? (
                    <div className="drop-content">
                      <p>
                        Перетягніть файл сюди (.txt, .docx) або натисніть для
                        вибору
                      </p>
                      <input
                        type="file"
                        accept=".txt,.docx"
                        onChange={handleFileChange}
                        id="file-input"
                      />
                    </div>
                  ) : (
                    <div className="file-info">
                      <span className="file-name">📄 {file.name}</span>
                      <button
                        type="button"
                        className="remove-btn"
                        onClick={handleRemoveFile}
                      >
                        ❌ Видалити
                      </button>
                    </div>
                  )}
                </div>
                {errors.file && (
                  <span className="error-text">{errors.file}</span>
                )}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="submit-btn"
            disabled={
              status === 'loading' ||
              (activeTab === 'text' && !values.text.trim()) ||
              (activeTab === 'file' && !file)
            }
          >
            {status === 'loading' ? 'Аналіз...' : 'Класифікувати'}
          </button>
        </form>

        {error && <div className="error-banner">Помилка: {error}</div>}

        {result && (
          <div className="result-card">
            <h2>Результат аналізу:</h2>
            <p className="category-badge">{result}</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
