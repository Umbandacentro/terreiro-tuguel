import { Suspense } from 'react'
import { LojaHeader } from './header'

export default function LojaLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F4F6F2', display: 'flex', flexDirection: 'column', fontFamily: 'sans-serif' }}>
      {/* Adicionado Suspense para não quebrar o build estático */}
      <Suspense fallback={<div style={{ height: '56px', backgroundColor: '#1F3D2C' }}></div>}>
        <LojaHeader />
      </Suspense>
      
      <main style={{ flex: 1, paddingBottom: '40px' }}>
        {children}
      </main>
    </div>
  )
}