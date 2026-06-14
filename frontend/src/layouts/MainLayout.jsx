import { Outlet, useLocation } from 'react-router-dom'
import Navbar from '../components/navbar/Navbar'

export default function MainLayout() {
  const location = useLocation()

  return (
    <div className="min-h-screen bg-black overflow-x-hidden">
      <Navbar />

      <div className="pt-[118px] min-h-screen">
        <main className="w-full min-w-0 overflow-x-hidden px-6">
          <Outlet key={location.pathname} />
        </main>
      </div>
    </div>
  )
}







