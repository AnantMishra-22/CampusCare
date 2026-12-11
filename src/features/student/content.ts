import { Accessibility, BookOpen, CircleHelp, HandCoins, HeartHandshake, House } from 'lucide-react'
import type { Concern, DepartmentId } from '../../domain/types.js'

export const concernDetails = {
  wellbeing: { icon: HeartHandshake, color: 'rose', description: 'Stress, feeling overwhelmed or personal concerns.' },
  academic: { icon: BookOpen, color: 'teal', description: 'Coursework, study planning and academic pressure.' },
  financial: { icon: HandCoins, color: 'sand', description: 'Fees, scholarships and education costs.' },
  accessibility: { icon: Accessibility, color: 'blue', description: 'Accommodations and access to campus life.' },
  welfare: { icon: House, color: 'lavender', description: 'Housing, food and other basic needs.' },
  unsure: { icon: CircleHelp, color: 'teal', description: 'You can ask someone to help find the right team.' },
} satisfies Record<Concern, { icon: typeof BookOpen; color: string; description: string }>

export const departmentConcerns: Record<DepartmentId, Concern> = {
  counselling: 'wellbeing', advising: 'academic', financial_aid: 'financial',
  accessibility: 'accessibility', welfare: 'welfare', coordination: 'unsure',
}
