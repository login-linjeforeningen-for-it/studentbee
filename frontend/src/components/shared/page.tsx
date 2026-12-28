import { ReactNode } from 'react'
import { PageContainer } from 'uibee/components'
import Title from './title'

type PageProps = {
    title: string
    tab?: string
    children: ReactNode
}

export default function Page({ title, tab = title, children }: PageProps) {
    return (
        <PageContainer title={title} className='pb-10'>
            <Title>{tab}</Title>
            {children}
        </PageContainer>
    )
}
