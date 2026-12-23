import { Schema } from 'effect'

/** Экраны практики курса, которые открывают уроки (`meta.unlocks`): `bench` —
    код с пропусками и запуск, `bisect` — поиск сломавшего коммита, `lab` — свой терминал. */
export const LinuxFeature = Schema.Literals([
  'bench.code',
  'bisect.commits',
  'lab.terminal',
])
export type LinuxFeature = typeof LinuxFeature.Type
