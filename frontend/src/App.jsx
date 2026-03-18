import { useState, useEffect } from 'react';
import { useClassifier } from './hooks/useClassifier.js';
import { useForm } from './hooks/useForm.js';
import config from '../../config.json';
import './App.css';

const validateForm = (values) => {
  const errors = {};
  if (!values.text.trim())
    errors.text = 'Текст документа не може бути порожнім';
  else if (values.text.length < 10)
    errors.text = 'Текст занадто короткий для точного аналізу';
  return errors;
};

export const App = () => {
  const [theme, setTheme] = useState(config.ui?.defaultTheme || 'light');
  const { status, result, error, classify } = useClassifier(
    'http://localhost:3000',
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const handleThemeChange = (newTheme) => () => setTheme(newTheme);

  const { values, errors, handleChange, handleSubmit } = useForm({
    initialValues: { text: '' },
    validate: validateForm,
    onSubmit: (formValues) => classify(formValues.text),
  });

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
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="text">Введіть текст службового документа:</label>
            <textarea
              id="text"
              value={values.text}
              onChange={handleChange('text')}
              placeholder="Наприклад: Прошу надати мені щорічну основну відпустку..."
              disabled={status === 'loading'}
            />
            {errors.text && <span className="error-text">{errors.text}</span>}
          </div>
          <button type="submit" disabled={status === 'loading'}>
            {status === 'loading' ? 'Аналіз...' : 'Класифікувати'}
          </button>
        </form>

        {error && <div className="error-banner">Помилка сервера: {error}</div>}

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
