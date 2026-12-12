export type AnswerOption = {
  value: string
  label: string
}

export type QuestionVideoData = {
  title: string
  src?: string
  captionsSrc?: string
  rutubeId?: string
}

export type BehaviourAnswer = 'notUsed' | 'emerging' | 'mastered'
export type EntryAnswer = 'yes' | 'no' | 'surpassed'

export type BehaviourQuestion = {
  id: string
  text: string
}

export type MatrixCell = {
  id: string
  name: string
  description: string
  allowComment: boolean
  questions: readonly BehaviourQuestion[]
  video?: QuestionVideoData
}

export type MatrixLevel = {
  id: string
  name: string
  entryQuestion: BehaviourQuestion & {
    description: string
    video?: QuestionVideoData
  }
  cells: readonly MatrixCell[]
}

export type QuestionnaireDraft = {
  entries: ReadonlyMap<string, EntryAnswer>
  cells: ReadonlyMap<string, 'yes' | 'no'>
  behaviours: ReadonlyMap<string, BehaviourAnswer>
  comments: ReadonlyMap<string, string>
}
