import Button from '@components/shared/button'
import { courseTitle } from '@utils/course'

type HeaderProps = {
    course: Course
    unsaved: boolean
    saving: boolean
    handleSave: () => void
    handleDelete: () => void
}

export default function Header({ course, unsaved, saving, handleSave, handleDelete }: HeaderProps) {
    return (
        <header className='mt-2 mb-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-4'>
            <h1 className='text-3xl text-balance md:text-4xl'>Edit {courseTitle(course)}</h1>
            <div className='flex items-center gap-2'>
                <Button text='Delete course' variant='secondary' onClick={handleDelete} />
                <div
                    className={
                        unsaved || saving ? 'max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-20 max-lg:bg-login-800 max-lg:p-3' : ''
                    }
                >
                    <Button
                        text={saving ? 'Saving…' : unsaved ? 'Save changes' : 'Saved'}
                        variant={unsaved ? 'primary' : 'secondary'}
                        className={`min-w-36 text-base! ${unsaved || saving ? 'max-lg:w-full' : ''}`}
                        onClick={handleSave}
                        disabled={!unsaved || saving}
                    />
                </div>
            </div>
        </header>
    )
}
