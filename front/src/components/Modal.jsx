import { XMarkIcon } from '@heroicons/react/24/solid'
import { Button } from './ButtonsTable'
import { useState } from 'react'

export function Modal ({ className, header, onClick, children }) {
  const [startY, setStartY] = useState(0)
  const [currentY, setCurrentY] = useState(0)
  const [isDragging, setIsDragging] = useState(false)

  const handleTouchStart = (e) => {
    setStartY(e.touches[0].clientY)
    setIsDragging(true)
  }

  const handleTouchMove = (e) => {
    if (!isDragging) return
    const currentTouchY = e.touches[0].clientY
    const diff = currentTouchY - startY
    if (diff > 0) { // Only allow dragging down
      setCurrentY(diff)
    }
  }

  const handleTouchEnd = () => {
    setIsDragging(false)
    if (currentY > 100) { // Threshold to close
      onClick()
    }
    setCurrentY(0) // Reset position
  }

  return (
    <div className={className}>
      <div
        className='fixed bottom-0 left-0 w-full rounded-t-xl rounded-b-none m-0 inset-auto animate-slideUp md:relative md:mx-0 md:w-1/2 md:inset-y-20 md:inset-x-1/4 md:rounded-xl md:animate-none bg-slate-50 dark:bg-slate-800 px-2 max-h-[85dvh] overflow-y-auto transition-transform duration-100 ease-out'
        style={{ transform: isDragging ? `translateY(${currentY}px)` : 'translateY(0)' }}
      >
        <div
          className='w-full h-6 flex justify-center items-center cursor-grab active:cursor-grabbing touch-none md:hidden'
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div className='w-12 h-1.5 bg-slate-300 dark:bg-slate-600 rounded-full' />
        </div>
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
  const [startY, setStartY] = useState(0)
  const [currentY, setCurrentY] = useState(0)
  const [isDragging, setIsDragging] = useState(false)

  const handleTouchStart = (e) => {
    setStartY(e.touches[0].clientY)
    setIsDragging(true)
  }

  const handleTouchMove = (e) => {
    if (!isDragging) return
    const currentTouchY = e.touches[0].clientY
    const diff = currentTouchY - startY
    if (diff > 0) { // Only allow dragging down
      setCurrentY(diff)
    }
  }

  const handleTouchEnd = () => {
    setIsDragging(false)
    if (currentY > 100) { // Threshold to close
      onClose()
    }
    setCurrentY(0) // Reset position
  }

  return (
    <div className={className} onClick={onClick}>
      <div
        className='absolute w-full rounded-t-lg bottom-0 bg-slate-50 dark:bg-slate-800 pb-8 px-2 animate-slideUp transition-transform duration-100 ease-out'
        style={{ transform: isDragging ? `translateY(${currentY}px)` : 'translateY(0)' }}
      >
        <div
          className='w-full h-6 flex justify-center items-center cursor-grab active:cursor-grabbing touch-none'
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div className='w-12 h-1.5 bg-slate-300 dark:bg-slate-600 rounded-full' />
        </div>
        <header className='w-full flex justify-around items-center border-b-2 border-slate-950 dark:border-slate-50'>
          <h1 className='my-2 text-xl'>{header}</h1>
          <Button onClick={onClose} buttonStyle='bg-transparent border-transparent w-auto my-0' iconButton={<XMarkIcon className='w-6 h-6 dark:fill-slate-50 fill-slate-950 hover:scale-125' />} />
        </header>
        {children}
      </div>
    </div>
  )
}
