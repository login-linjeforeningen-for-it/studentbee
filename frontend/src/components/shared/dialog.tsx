import { ReactNode, useLayoutEffect, useRef } from 'react'

type DialogProps = {
    title: string
    className?: string
    closeKey?: string
    onClose: () => void
    children: ReactNode
}

export default function Dialog({ title, className = 'max-w-md bg-(--panel)', closeKey, onClose, children }: DialogProps) {
    const dialog = useRef<HTMLDialogElement>(null)

    useLayoutEffect(() => {
        const panel = dialog.current!
        panel.showModal()
        ;(panel.querySelector<HTMLElement>('[data-focus] button') ?? panel).focus()
        return () => panel.close()
    }, [])

    return (
        <dialog
            ref={dialog}
            aria-label={title}
            className={`outline-none m-auto w-[calc(100%-2rem)] max-h-[90dvh] rounded-md border border-login-text/15
                text-login-text backdrop:bg-black/60 backdrop:backdrop-blur-sm ${className}`}
            onCancel={(event) => {
                event.preventDefault()
                onClose()
            }}
            onKeyDown={(event) => {
                event.stopPropagation()
                if (!event.repeat && event.key.toLowerCase() === closeKey) onClose()
            }}
            onClick={(event) => {
                if (event.target === event.currentTarget) onClose()
            }}
        >
            {children}
        </dialog>
    )
}
