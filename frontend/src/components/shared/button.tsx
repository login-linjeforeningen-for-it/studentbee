import { ComponentProps } from 'react'
import { Button as UibeeButton } from 'uibee/components'

export default function Button({ variant = 'primary', className = '', ...props }: ComponentProps<typeof UibeeButton>) {
    const primary = variant === 'primary' ? 'text-base! text-black!' : ''

    return <UibeeButton {...props} variant={variant} className={`h-12! ${primary} ${className}`} />
}
