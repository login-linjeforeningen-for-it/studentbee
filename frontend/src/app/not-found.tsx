import Button from '@components/shared/button'
import Page from '@components/shared/page'

export default function NotFound() {
    return (
        <Page title='Page not found'>
            <section className='panel corner p-6 md:p-10'>
                <p className='pr-16 text-2xl'>There is no page or course at this address.</p>
                <Button text='All courses' path='/course' className='mt-6 px-6!' />
            </section>
        </Page>
    )
}
