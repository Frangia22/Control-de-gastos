import type { Movement } from '../types'

const sample: Movement = {
  id: 1,
  date: '2026-01-01',
  detail: 'Smoke test',
  amount: 100,
  currencyCode: 'ARS',
  idUser: 1,
  idMovementType: 1,
  idWayToPay: 1
}

export function FoundationSmoke () {
  return <p data-testid="foundation-smoke">{sample.detail}</p>
}
