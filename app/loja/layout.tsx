import { LojaHeader } from './header'

export default function LojaLayout({ children }: { children: React.ReactNode }) {
  return (
    // Fundo principal: #F4F6F2
    <div style={{ minHeight: '100vh', backgroundColor: '#F4F6F2', display: 'flex', flexDirection: 'column', fontFamily: 'sans-serif' }}>
      <LojaHeader />
      <main style={{ flex: 1, paddingBottom: '40px' }}>
        {children}
      </main>
    </div>
  )
}