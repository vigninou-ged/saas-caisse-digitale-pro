import React, { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { BottomNav } from './BottomNav'
import { Header } from './Header'
import { ToastProvider } from '../ui/Toast'
import { BanniereOffline } from '../ui/BanniereOffline'
export const AppLayout: React.FC = () => {
  const location = useLocation()
  const [sidebarOuverte, setSidebarOuverte] = useState(false)
  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F4F7FA] font-sans">
      <BanniereOffline/>
      <ToastProvider/>
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:flex-shrink-0">
        <Sidebar cheminActuel={location.pathname}/>
      </aside>
      {sidebarOuverte && <div className="fixed inset-0 z-40 bg-primary-900/50 backdrop-blur-sm lg:hidden animate-fade-in" onClick={()=>setSidebarOuverte(false)}/>}
      <aside className={`fixed top-0 left-0 z-50 h-full w-64 flex-col transform transition-transform duration-300 lg:hidden ${sidebarOuverte?'flex translate-x-0':'flex -translate-x-full'}`}>
        <Sidebar cheminActuel={location.pathname} onNaviguer={()=>setSidebarOuverte(false)}/>
      </aside>
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        <Header onOuvrirMenu={()=>setSidebarOuverte(true)}/>
        <main className="flex-1 overflow-y-auto px-3 py-3 sm:px-4 sm:py-4 lg:px-6 lg:py-6 pb-20 lg:pb-6">
          <Outlet/>
        </main>
        <nav className="lg:hidden"><BottomNav cheminActuel={location.pathname}/></nav>
      </div>
    </div>
  )
}
export default AppLayout
