import { useEffect, useState } from 'react'
import { Keyboard, X } from 'lucide-react'
import Dialog from '@components/shared/dialog'

export default function Shortcuts() {
    const [open, setOpen] = useState(false)

    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            const target = event.target as HTMLElement

            if (event.repeat || event.metaKey || event.ctrlKey || event.altKey || target.matches('input, textarea, select')) {
                return
            }

            if (event.key.toLowerCase() === 'q') {
                setOpen((previous) => !previous)
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [])

    return (
        <>
            <button
                className='hidden w-full cursor-pointer items-center justify-between rounded-md px-3 py-2 text-sm text-login-text/70
                    transition-colors hover:bg-login-text/5 hover:text-login-text lg:flex'
                aria-expanded={open}
                aria-keyshortcuts='Q'
                onClick={() => setOpen(true)}
            >
                Keyboard shortcuts
                <kbd className='grid size-6 place-items-center rounded-md border border-login-text/15 text-xs'>Q</kbd>
            </button>
            {open && (
                <Dialog title='Keyboard shortcuts' closeKey='q' onClose={() => setOpen(false)}>
                    <div className='p-5'>
                        <header className='flex items-center gap-3'>
                            <Keyboard className='text-login' size={22} aria-hidden='true' />
                            <h2 className='flex-1 text-lg font-semibold'>Keyboard shortcuts</h2>
                            <button
                                aria-label='Close shortcuts'
                                className='grid size-8 cursor-pointer place-items-center rounded-md text-login-text/80 hover:bg-login-500
                                    outline-none focus-visible:ring-1 focus-visible:ring-login'
                                onClick={() => setOpen(false)}
                            >
                                <X size={18} />
                            </button>
                        </header>
                        <h3 className='mt-5 mb-2 text-xs font-medium text-login-text/80'>Answers</h3>
                        <Shortcut label='Choose an answer' keys={['1-9']} />
                        <Shortcut label='Choose answer 10' keys={['0']} />
                        <Shortcut label='Next answer' keys={['↓']} />
                        <Shortcut label='Previous answer' keys={['↑', 'W']} />
                        <Shortcut label='Choose the focused answer' keys={['Space', 'Enter']} />
                        <Shortcut label='Check answer, then next question' keys={['Enter', '→', 'D', 'N']} />
                        <h3 className='mt-4 mb-2 border-t border-login-text/15 pt-4 text-xs font-medium text-login-text/80'>Navigation</h3>
                        <Shortcut label='Previous question' keys={['←', 'A', 'B', 'P']} />
                        <Shortcut label='Skip question' keys={['S']} />
                        <Shortcut label='Toggle shortcuts' keys={['Q']} />
                        <Shortcut label='Close' keys={['Esc']} />
                    </div>
                </Dialog>
            )}
        </>
    )
}

function Shortcut({ label, keys }: { label: string; keys: string[] }) {
    return (
        <div className='flex items-center justify-between gap-2 py-1.5 text-sm'>
            <span>{label}</span>
            <div className='flex shrink-0 gap-1.5'>
                {keys.map((key) => (
                    <kbd
                        key={key}
                        className='grid h-6 min-w-6 place-items-center rounded-md border border-login-text/15 bg-login-600
                            px-1.5 font-mono text-xs shadow-[0_1px_0_var(--color-login-400)]'
                    >
                        {key}
                    </kbd>
                ))}
            </div>
        </div>
    )
}
