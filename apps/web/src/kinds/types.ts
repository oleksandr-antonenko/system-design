import type { BoardDoc, BoardOp } from '../domain/board'
import type { ComponentKind } from '../domain/catalog'
import type { Goal as FlowGoal } from '../domain/goals'
import type { SimResult } from '../domain/simulate'
import type { DomainMessage } from '../i18n/domainMessage'
import type { Goal as NetGoal } from '../net/goals'
import type { NetMessage } from '../net/message'
import type { DeviceKind } from '../net/model'
import type * as FlowBoard from './flow/board'
import type { FlowStage, StepContext } from './flow/dsl'
import type * as KernelBoard from './kernel/board'
import type {
  KernelDoc,
  KernelGoal,
  KernelMessage,
  KernelOp,
} from './kernel/doc'
import type { KernelStage, KernelSurface } from './kernel/dsl'
import type * as PacketBoard from './packet/board'
import type {
  PacketContext,
  PacketDoc,
  PacketOp,
  PacketRun,
} from './packet/doc'
import type { PacketStage, PacketSurface } from './packet/dsl'
import type * as ScenarioBoard from './scenario/board'
import type {
  ScenarioDoc,
  ScenarioGoal,
  ScenarioMessage,
  ScenarioOp,
} from './scenario/doc'
import type { ScenarioStage, ScenarioSurface } from './scenario/dsl'

/** Типы вида System Design. */
export type FlowTypes = Readonly<{
  Id: 'flow'
  Doc: BoardDoc
  Op: BoardOp
  Goal: FlowGoal
  Run: SimResult
  Stage: FlowStage
  Palette: ComponentKind
  Message: DomainMessage
  Prose: StepContext
  Annotation: SimResult
  Surface: 'board'
  BoardModel: FlowBoard.Model
  BoardMessage: FlowBoard.Message
}>

/** Типы вида сетей. */
export type PacketTypes = Readonly<{
  Id: 'packet'
  Doc: PacketDoc
  Op: PacketOp
  Goal: NetGoal
  Run: PacketRun
  Stage: PacketStage
  Palette: DeviceKind
  Message: NetMessage
  Prose: PacketContext
  Annotation: PacketContext
  Surface: PacketSurface
  BoardModel: PacketBoard.Model
  BoardMessage: PacketBoard.Message
}>

/** Типы вида «сценарий» (курс безопасности): кадры и экраны. */
export type ScenarioTypes = Readonly<{
  Id: 'scenario'
  Doc: ScenarioDoc
  Op: ScenarioOp
  Goal: ScenarioGoal
  Run: ScenarioDoc
  Stage: ScenarioStage
  Palette: never
  Message: ScenarioMessage
  Prose: ScenarioDoc
  Annotation: ScenarioDoc
  Surface: ScenarioSurface
  BoardModel: ScenarioBoard.Model
  BoardMessage: ScenarioBoard.Message
}>

/** Типы вида «ядро» (курс Linux fundamentals): карта, код, bisect. */
export type KernelTypes = Readonly<{
  Id: 'kernel'
  Doc: KernelDoc
  Op: KernelOp
  Goal: KernelGoal
  Run: KernelDoc
  Stage: KernelStage
  Palette: never
  Message: KernelMessage
  Prose: KernelDoc
  Annotation: KernelDoc
  Surface: KernelSurface
  BoardModel: KernelBoard.Model
  BoardMessage: KernelBoard.Message
}>

/** Виды доски по id из `defineCourse({ board })`. Новый вид — новая строка. */
export type KindTypesById = Readonly<{
  flow: FlowTypes
  packet: PacketTypes
  scenario: ScenarioTypes
  kernel: KernelTypes
}>
