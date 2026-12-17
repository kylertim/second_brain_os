export const IDEA_TITLE_MAX_LENGTH = 200
export const IDEA_CONTENT_MAX_LENGTH = 20_000

export type IdeaListItem = Readonly<{
  id: string
  title: string
  content: string
  created_at: string
  updated_at: string
}>

export type CreateIdeaResult =
  | {
      ok: true
      idea: IdeaListItem
    }
  | {
      ok: false
      code: "VALIDATION_ERROR"
      fieldErrors: {
        title?: string
        content?: string
      }
    }
  | {
      ok: false
      code: "CREATE_FAILED"
      message: string
    }

export type ListIdeasResult =
  | {
      ok: true
      ideas: IdeaListItem[]
    }
  | {
      ok: false
      code: "READ_FAILED"
      message: string
    }

export type UpdateIdeaResult =
  | {
      ok: true
      idea: IdeaListItem
    }
  | {
      ok: false
      code: "VALIDATION_ERROR"
      fieldErrors: {
        id?: string
        title?: string
        content?: string
      }
    }
  | {
      ok: false
      code: "NOT_FOUND"
      message: string
    }
  | {
      ok: false
      code: "UPDATE_FAILED"
      message: string
    }

export type DeleteIdeaResult =
  | {
      ok: true
      id: string
    }
  | {
      ok: false
      code: "VALIDATION_ERROR"
      fieldErrors: {
        id?: string
      }
    }
  | {
      ok: false
      code: "NOT_FOUND"
      message: string
    }
  | {
      ok: false
      code: "DELETE_FAILED"
      message: string
    }