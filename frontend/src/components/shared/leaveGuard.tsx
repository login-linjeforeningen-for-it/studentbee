import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import ConfirmDialog from './confirmDialog'

export default function LeaveGuard() {
    const router = useRouter()
    const [target, setTarget] = useState('')

    useEffect(() => {
        function warn(event: BeforeUnloadEvent) {
            event.preventDefault()
        }

        function intercept(event: MouseEvent) {
            const link = (event.target as Element).closest('a')

            if (!link || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
                return
            }

            const url = new URL(link.href, location.href)
            const leaves = url.origin === location.origin && url.pathname !== location.pathname && !url.pathname.startsWith('/api/')

            if (leaves && !link.hasAttribute('download') && (!link.target || link.target === '_self')) {
                event.preventDefault()
                setTarget(url.pathname + url.search + url.hash)
            }
        }

        window.addEventListener('beforeunload', warn)
        document.addEventListener('click', intercept, true)
        return () => {
            window.removeEventListener('beforeunload', warn)
            document.removeEventListener('click', intercept, true)
        }
    }, [])

    return (
        target && (
            <ConfirmDialog
                title='Leave without saving?'
                description='Your changes on this page are not saved.'
                confirmText='Leave'
                cancelText='Stay'
                onConfirm={() => router.push(target)}
                onClose={() => setTarget('')}
            />
        )
    )
}
