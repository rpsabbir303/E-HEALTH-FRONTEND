'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { 
  Phone, 
  FileText, 
  DollarSign, 
  CreditCard, 
  BarChart3, 
  Users,
  Home,
  Building2,
  ClipboardCheck,
  FolderOpen,
  Stethoscope,
  Activity
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', href: '/', icon: Home },
  { name: 'Cabina', href: '/intake', icon: Phone },
  { name: 'SICAS', href: '/sicas', icon: ClipboardCheck },
  { name: 'Redes', href: '/redes', icon: Building2 },
  { name: 'Dictamen', href: '/dictamen', icon: Stethoscope },
  { name: 'Auditoría Pagos', href: '/pagos', icon: DollarSign },
  { name: 'Torre de Control', href: '/kpis', icon: Activity },
  { name: 'Administración', href: '/settings', icon: Users },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="flex h-full w-64 flex-col bg-gray-900">
      <div className="flex h-16 shrink-0 items-center px-6">
        <div className="flex items-center">
          <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center">
            <span className="text-white font-bold text-sm">EH</span>
          </div>
          <div className="ml-3">
            <h1 className="text-white font-semibold text-lg">EHealth</h1>
            <p className="text-gray-400 text-xs">Platform</p>
          </div>
        </div>
      </div>
      <nav className="flex flex-1 flex-col px-4 py-4">
        <ul role="list" className="flex flex-1 flex-col gap-y-2">
          {navigation.map((item) => {
            const isActive = pathname === item.href;
            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className={cn(
                    'group flex gap-x-3 rounded-md p-3 text-sm leading-6 font-semibold transition-colors',
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-300 hover:text-white hover:bg-gray-800'
                  )}
                >
                  <item.icon
                    className={cn(
                      'h-6 w-6 shrink-0',
                      isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'
                    )}
                    aria-hidden="true"
                  />
                  {item.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
