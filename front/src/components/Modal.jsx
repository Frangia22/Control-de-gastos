import { XMarkIcon } from '@heroicons/react/24/solid'
import { Button } from './ButtonsTable'

export function Modal ({ className, header, onClick, children }) {
  return (
    <div className={className}>
      <div className='mx-4 md:mx-0 sm:w-3/5 md:w-1/2 relative inset-y-[20px] sm:inset-y-[18%] md:inset-y-20 sm:inset-x-[18%] md:inset-x-1/4 bg-slate-50 dark:bg-slate-800 px-2 rounded-xl max-h-[85dvh] overflow-y-auto'>
        <header className='w-full flex justify-around items-center border-b-2 border-slate-950 dark:border-slate-50'>
          <h1 className='my-2 text-base'>{header}</h1>
          <Button onClick={onClick} buttonStyle='bg-transparent border-transparent w-auto my-0' iconButton={<XMarkIcon className='w-6 h-6 dark:fill-slate-50 fill-slate-950 hover:scale-125' />} />
        </header>
        {children}
      </div>
    </div>
  )
}
export function ModalView ({ className, header, onClick, children, onClose }) {
  return (
    <div className={className} onClick={onClick}>
      <div className='absolute w-full rounded-t-lg bottom-0 bg-slate-50 dark:bg-slate-800 pb-8 px-2'>
        <header className='w-full flex justify-around items-center border-b-2 border-slate-950 dark:border-slate-50'>
          <h1 className='my-2 text-xl'>{header}</h1>
          <Button onClick={onClose} buttonStyle='bg-transparent border-transparent w-auto my-0' iconButton={<XMarkIcon className='w-6 h-6 dark:fill-slate-50 fill-slate-950 hover:scale-125' />} />
        </header>
        {children}
      </div>
    </div>
  )
}
