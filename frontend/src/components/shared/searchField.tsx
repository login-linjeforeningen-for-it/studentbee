import { ComponentProps } from 'react'
import { Search } from 'lucide-react'

export default function SearchField({ label, ...props }: ComponentProps<'input'> & { label: string }) {
    return (
        <label className='relative w-full sm:max-w-md'>
            <span className='sr-only'>{label}</span>
            <Search size={20} className='absolute top-1/2 left-4 -translate-y-1/2 text-login-text/60' aria-hidden='true' />
            <input
                {...props}
                type='search'
                className='panel h-12 w-full pr-4 pl-12 outline-login placeholder:text-login-text/60 focus-visible:outline-2'
            />
        </label>
    )
}
