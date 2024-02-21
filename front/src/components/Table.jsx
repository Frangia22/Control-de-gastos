import { ButtonsTable } from './ButtonsTable'

export function Table ({ title, headers, dataRow }) {
  return (
    <>
      <div className='w-full lg:w-1/2 lg:mx-4 bg-slate-50 p-2 rounded-xl'>
        <h1 className='m-0 p-1 text-xl text-center'>{title}</h1>
        <table className='w-full min-w-max table-auto bg-white rounded'>
          <thead className='bg-slate-200 rounded'>
            <tr>
              {headers.map(item =>
                <th key={item.key} className='text-slate-950 font-medium text-sm'>{item.name}</th>
              )}
            </tr>
          </thead>
          <tbody>
            {dataRow.map((row) =>
              <tr key={row.id}>
                {headers.map(header =>
                  <th className='text-xs text-slate-950' key={header.key}>{header.key === 'amount'
                    ? `$ ${row[header.key]}`
                    : header.key === 'status'
                      ? (
                        <ButtonsTable value={row[header.key]} />
                        )
                      : (row[header.key])}
                  </th>
                )}
              </tr>
            )}
            {/* <tr>
              <td className='text-xs'>Compras</td>
              <th className='text-xs'>10-02-2024</th>
              <th className='text-xs'>$10000</th>
              <th className='text-xs'>Transferencia</th>
            </tr> */}
          </tbody>
        </table>
      </div>
    </>
  )
}
