import { createBrowserRouter, Navigate } from 'react-router-dom';
import Wallet from '../pages/Wallet';
import Upload from '../pages/Upload';
import Vault from '../pages/Vault';
import AppLayout from '../components/AppLayout';

export const routes = createBrowserRouter([
  { path: '/', element: <Wallet /> },
  {
    element: <AppLayout />,
    children: [
      { path: '/upload', element: <Upload /> },
      { path: '/vault', element: <Vault /> },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
