import { useState } from 'react'
import { Button } from '../components/ButtonsTable'
import { Card } from '../components/Card'
import { Table } from '../components/Table'
import { Calendar, Dropdown, InputText } from '../components/Input'
import { Modal } from '../components/Modal'
const headersIncome = [
  { key: 'details', name: 'Detalles' },
  { key: 'date', name: 'Fecha' },
  { key: 'amount', name: 'Monto' },
  { key: 'waytopay', name: 'Forma de pago' }
]
const incomes = [
  { id: 1, details: 'Sueldo', date: '21-02-2024', amount: 150000, waytopay: 'Transferencia' },
  { id: 2, details: 'Sueldo', date: '21-02-2024', amount: 100000, waytopay: 'Transferencia' },
  { id: 3, details: 'Sueldo', date: '21-01-2024', amount: 150000, waytopay: 'Transferencia' },
  { id: 4, details: 'Sueldo', date: '21-01-2024', amount: 100000, waytopay: 'Transferencia' },
  { id: 5, details: 'Sueldo', date: '21-12-2023', amount: 100000, waytopay: 'Transferencia' }
]
const wayToPay = [
  { name: 'Transferencia', id: 1 },
  { name: 'Debito', id: 2 },
  { name: 'Efectivo', id: 3 }
]
export function DashIncomes () {
  const [visible, setVisible] = useState(false)
  return (
    <main className='flex flex-col w-full'>
      <section className='flex flex-col lg:flex-row items-center justify-around lg:h-full lg:w-auto mx-4 lg:my-2'>
        <Card title='Total en pesos' amount='10000' />
        <Card title='Total ingresos' quanty='2' />
      </section>
      <section className='lg:flex w-3/4 mx-auto my-2'>
        <Button onClick={() => setVisible(true)} title='Agregar ingreso' buttonStyle='rounded-full bg-green-500/90 border-green-600/95 text-slate-900 hover:text-stone-950 hover:font-bold w-44 py-1 px-6 my-2' />
        <Modal header='Agregar ingreso' onClick={() => setVisible(false)} className={visible ? 'fixed z-40 inset-0 overflow-y-auto bg-slate-950/50' : 'hidden'}>
          <div className='w-1/2 mx-auto mt-4'>
            <form action=''>
              <InputText label='Monto' inputId='amount' />
              <InputText label='Detalles' inputId='details' />
              <Calendar label='Fecha' name='date' placeholder='21-02-2024' />
              <Dropdown options={wayToPay} name='wayToPay' optionLabel='Forma de pago' />
              <InputText label='Referencia' inputId='reference' />
              <InputText label='Notas' inputId='note' />
              <Button type='submit' title='Agregar ingreso' buttonStyle='rounded-full bg-green-500/90 border-green-600/95 text-slate-900 hover:text-stone-950 hover:font-bold my-2 py-1.5 px-3' />
            </form>
          </div>
        </Modal>

      </section>
      <section className='hidden lg:flex lg:flex-row justify-around w-full'>
        <Table title='Ingresos' width='w-3/4' actions headers={headersIncome} dataRow={incomes} />
      </section>
    </main>
  )
}
