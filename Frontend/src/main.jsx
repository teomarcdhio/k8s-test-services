import { StrictMode } from 'react';
import ReactDOM from 'react-dom/client';
import { initInstrumentation } from './observability/instrumentation.ts';
import App from './App.tsx';

initInstrumentation();

const rootElement = document.getElementById('root');
if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}