import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// 1. Gerekli sarmallayıcı paketleri içeri alıyoruz
import { Provider } from 'react-redux'
import { store } from './store' // Kendi store dosyanın gerçek yolu
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

// 2. TanStack Query için bir client örneği oluşturuyoruz
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false, // Sayfa değiştirip dönünce otomatik istek atmasın
      retry: false, // İstek patlarsa tekrar tekrar backend'i yormasın
    },
  },
})

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {/* 3. Uygulamayı önce Redux Provider, sonra QueryClientProvider ile sarmallıyoruz */}
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </Provider>
  </React.StrictMode>,
)