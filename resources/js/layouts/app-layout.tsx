import { usePage } from '@inertiajs/react';
import NotificationsOnboardingModal from '@/components/notifications-onboarding-modal';
import { useSyncPushSubscription } from '@/hooks/use-push-notifications';
import { useRecordInstallOnLaunch } from '@/hooks/use-pwa-install';
import AppLayoutTemplate from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';

export default function AppLayout({
    breadcrumbs = [],
    children,
}: {
    breadcrumbs?: BreadcrumbItem[];
    children: React.ReactNode;
}) {
    const { auth } = usePage().props;

    useSyncPushSubscription(auth.user?.id);
    useRecordInstallOnLaunch(auth.user?.id, auth.user?.pwa_installed_at);

    return (
        <AppLayoutTemplate breadcrumbs={breadcrumbs}>
            {children}
            {auth.user && <NotificationsOnboardingModal />}
        </AppLayoutTemplate>
    );
}
