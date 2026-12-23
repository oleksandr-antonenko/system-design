import { Schema } from 'effect'
import { defineMessageUnion } from 'foldkit/message'

// MESSAGE

export const Message = defineMessageUnion({
  ClickedBlock: { id: Schema.String },
  ClickedReplaySignal: {},
})
export type Message = typeof Message.Type
