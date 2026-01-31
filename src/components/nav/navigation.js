'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'

export default function Navigation() {
  const pathname = usePathname()
  
  return (
    <nav className="border-b">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <div className="text-xl font-bold">
          <Link href="/">Parcel Explorer</Link>
        </div>
        
        <div className="flex items-center space-x-4">
          {pathname !== '/' && (
            <Link href="/">
              <Button variant="ghost">Home</Button>
            </Link>
          )}
          <Link href="/dashboard">
            <Button variant="ghost">Dashboard</Button>
          </Link>
        </div>
      </div>
    </nav>
  )
}