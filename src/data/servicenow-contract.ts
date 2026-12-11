import type { CaseEvent, SupportCase } from '../domain/types.js'

export interface ServiceNowCaseAdapter {
  createCase(item: SupportCase): Promise<{ externalId: string }>
  getCase(externalId: string): Promise<SupportCase | undefined>
  listCases(): Promise<SupportCase[]>
  updateCase(externalId: string, item: SupportCase): Promise<void>
  addEvent(externalId: string, event: CaseEvent): Promise<void>
}
