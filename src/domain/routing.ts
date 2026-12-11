import { concerns, departments, isOwnKey, urgencies } from './types.js'
import type { Concern, DepartmentId, Priority, RequestInput, Urgency } from './types.js'

export interface RoutingRules {
  concern: Readonly<Record<Concern, { departmentId: DepartmentId; explanation: string }>>
  urgency: Readonly<Record<Exclude<Urgency, 'immediate'>, { priority: Priority; review: boolean }>>
}

export const routingRules: RoutingRules = {
  concern: {
    wellbeing: { departmentId: 'counselling', explanation: 'Student Counselling supports students with stress and emotional wellbeing concerns.' },
    academic: { departmentId: 'advising', explanation: 'Academic Advising helps students work through coursework and study difficulties.' },
    financial: { departmentId: 'financial_aid', explanation: 'Financial Aid & Scholarships can discuss education costs and possible funding options.' },
    accessibility: { departmentId: 'accessibility', explanation: 'Accessibility Services can discuss accommodations and help remove barriers to participation.' },
    welfare: { departmentId: 'welfare', explanation: 'Student Welfare & Residence Support helps students with accommodation and basic needs.' },
    unsure: { departmentId: 'coordination', explanation: 'Student Support Coordination can review your request and identify the right team with you.' },
  },
  urgency: {
    routine: { priority: 'standard', review: false },
    soon: { priority: 'elevated', review: false },
    today: { priority: 'urgent_review', review: true },
    unsure: { priority: 'elevated', review: true },
  },
}

type RoutineRecommendation = {
  immediateHelp: false
  departmentId: DepartmentId
  alternativeDepartmentId?: DepartmentId
  priority: Priority
  explanation: string
  needsHumanReview: boolean
}

export type Recommendation = RoutineRecommendation | { immediateHelp: true; needsHumanReview: true; explanation: string }

export function recommend(
  { concern, urgency, secondaryConcern }: Pick<RequestInput, 'concern' | 'urgency' | 'secondaryConcern'>,
  rules: RoutingRules = routingRules,
): Recommendation {
  if (urgency === 'immediate') {
    return { immediateHelp: true, needsHumanReview: true, explanation: 'Get immediate help from a person or emergency service.' }
  }
  if (!isOwnKey(concerns, concern) || !isOwnKey(urgencies, urgency) ||
      (secondaryConcern !== undefined && !isOwnKey(concerns, secondaryConcern))) {
    throw new Error('Choose a valid concern and urgency.')
  }

  const { departmentId, explanation } = rules.concern[concern]
  const { priority, review } = rules.urgency[urgency]
  const secondaryDepartment = secondaryConcern ? rules.concern[secondaryConcern].departmentId : undefined
  const alternativeDepartmentId = [secondaryDepartment, 'coordination' as const]
    .find((candidate) => candidate && candidate !== departmentId)

  return {
    immediateHelp: false,
    departmentId,
    alternativeDepartmentId,
    priority,
    explanation,
    needsHumanReview: review || concern === 'unsure' || Boolean(secondaryDepartment && secondaryDepartment !== departmentId),
  }
}

export function chooseRoute(recommendation: RoutineRecommendation, choice: RequestInput['routeChoice']): RoutineRecommendation {
  switch (choice) {
    case undefined:
    case 'suggested':
      return recommendation
    case 'human_review':
      return { ...recommendation, needsHumanReview: true }
    case 'alternative': {
      const departmentId = recommendation.alternativeDepartmentId
      if (!departmentId) throw new Error('There is no alternative team for this request.')
      return {
        ...recommendation,
        departmentId,
        alternativeDepartmentId: recommendation.departmentId,
        explanation: `You chose ${departments[departmentId].name} instead of the suggested team. Staff can review the route.`,
        needsHumanReview: true,
      }
    }
    default:
      throw new Error('Choose a valid support route.')
  }
}
