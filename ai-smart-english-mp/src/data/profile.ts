import type { ChildProfile } from '@/types/learning'

/** 默认学员档案（可由家长在「家长小屋」修改昵称） */
export const CHILD: ChildProfile = {
  childId: 'child_default',
  nick: '小朋友',
  age: 5,
  gradeLabel: '幼儿园',
  consentStatus: 'guardian_agreed',
}
