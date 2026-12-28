import { useState } from 'react'
import Button from './button'
import Dialog from './dialog'

type ConfirmDialogProps = {
    title: string
    description: string
    confirmText: string
    cancelText?: string
    danger?: boolean
    onConfirm: () => Promise<void> | void
    onClose: () => void
}

export default function ConfirmDialog({
    title,
    description,
    confirmText,
    cancelText = 'Cancel',
    danger = true,
    onConfirm,
    onClose
}: ConfirmDialogProps) {
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')

    async function confirm() {
        setBusy(true)
        setError('')

        try {
            await onConfirm()
        } catch (error) {
            setError((error as Error).message)
            setBusy(false)
        }
    }

    return (
        <Dialog
            title={title}
            onClose={() => {
                if (!busy) onClose()
            }}
        >
            <div className='p-6'>
                <h2 className='text-xl'>{title}</h2>
                <p className='mt-2 text-login-text/70'>{description}</p>
                {error && (
                    <p role='alert' className='mt-4 text-red-400 light:text-red-700'>
                        That did not work: {error}
                    </p>
                )}
                <div data-focus className='mt-6 flex flex-wrap justify-end gap-2'>
                    <Button text={cancelText} variant='secondary' disabled={busy} onClick={onClose} />
                    <Button text={confirmText} variant={danger ? 'danger' : 'primary'} disabled={busy} onClick={confirm} />
                </div>
            </div>
        </Dialog>
    )
}
