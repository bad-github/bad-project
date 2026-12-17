import AppProviders from './app-providers';
import {RouterProvider} from 'react-router';
import {router} from './router';
import { useFaviconTheme } from './hooks/use-favicon-theme';

export default function App() {
  useFaviconTheme();
  return (
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  );
}
