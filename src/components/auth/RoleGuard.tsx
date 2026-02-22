'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { getUserRole } from '@/app/actions';

interface RoleGuardProps {
    children: React.ReactNode;
    allowedRoles: string[];
}

export function RoleGuard({ children, allowedRoles }: RoleGuardProps) {
    const [authorized, setAuthorized] = useState<boolean | null>(null);
    const router = useRouter();

    useEffect(() => {
        const checkAuth = async () => {
            const { data: { session } } = await supabase.auth.getSession();

            if (!session) {
                router.push('/login');
                return;
            }

            const role = await getUserRole(session.user.id);

            if (allowedRoles.includes(role)) {
                setAuthorized(true);
            } else {
                setAuthorized(false);
                // Redirect to their own dashboard if not authorized for forensic tools
                router.push('/user/dashboard');
            }
        };

        checkAuth();
    }, [allowedRoles, router]);

    if (authorized === null) {
        return (
            <div className="min-h-[400px] flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-cyan-500/30 border-t-cyan-500"></div>
            </div>
        );
    }

    return authorized ? <>{children}</> : null;
}
