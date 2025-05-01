export function SkeletonSign({ children }) {
  return (
    <section className='grid w-full h-screen mx-2 md:w-3/5 place-items-center mb-0 md:mx-auto'>
      <div className='flex w-full sm:w-[320px] md:w-4/5 lg:w-3/4 xl:w-2/4 bg-slate-50/30 dark:bg-slate-800 rounded-xl shadow-md dark:shadow-slate-700'>
        <div className='hidden md:block md:basis-1/2'>
          <img className='h-full object-cover rounded-l-xl aspect-auto' src='../../img/sign.avif' alt='Imagen ilustrativa' />
        </div>
        {children}
      </div>
    </section>
  )
}
