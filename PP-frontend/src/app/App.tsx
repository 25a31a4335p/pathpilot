import { BrowserRouter } from 'react-router-dom';
import { AppRoutes } from '@/routes/router';
import { AppProviders } from './AppProviders';

export function App() {
  return (
    <BrowserRouter>
      <AppProviders>
        <AppRoutes />
      </AppProviders>
    </BrowserRouter>
  );
}
