import { XMarkIcon } from '@heroicons/react/24/solid'
import { Button } from './ButtonsTable'

export function Popups ({ message, onClick, showMessage, className }) {
  return (
    <aside
      className={showMessage ? `fixed bottom-4 end-4 z-50 w-80 flex items-center mx-4 justify-center gap-4 rounded-lg ${className} px-4 py-2 animate-bounce` : 'hidden'}
    >
      <span className='text-sm font-bold hover:opacity-75'>
        {message}
      </span>
      <Button onClick={onClick} buttonStyle='bg-transparent border-transparent mb-0 w-auto' iconButton={<XMarkIcon className='w-6 h-6' />} />
    </aside>

  )
}
