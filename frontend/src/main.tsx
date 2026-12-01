import { QueryClient, QueryClientProvider } from '@tanstack/react-query' //настройки кэширования
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'

import './index.css'

import { router } from './app/router'
const queryClient = new QueryClient() //клиент, который управляет кэшом, фоновым обновлением и состоянием всех API-запросов в приложении

createRoot(document.getElementById('root')!).render(<RouterProvider router={router} />)

createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={queryClient}>
    <RouterProvider router={router} />
  </QueryClientProvider>,
)
