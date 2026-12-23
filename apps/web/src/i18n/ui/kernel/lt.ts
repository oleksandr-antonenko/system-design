import type { KernelStrings } from './types'

export const kernelLt: KernelStrings = {
  taskHeading: 'Praktika',
  taskHowTo:
    'Klysti galima kiek norite: kiekviena klaida parodys, kas negerai.',
  pickHowTo: 'Paspauskite bloką žemėlapyje.',
  solveFirst: 'Pirmiausia išspręskite užduotį',

  boardLabel: 'Sistemos žemėlapis',
  layer: {
    user: 'Programos (user space)',
    boot: 'Paleidimas',
    kernel: 'Branduolys (kernel space)',
    driver: 'Tvarkyklės, branduolio dalis',
    hw: 'Aparatinė įranga',
  },
  replaySignal: 'Pakartoti kelią',

  benchTab: 'Kodas ir paleidimas',
  slotOf: (index, count) => `${index} tarpas iš ${count}.`,
  run: 'Paleisti',
  fillFirst: count => `Liko tarpų: ${count}`,
  output: 'Paleidimo išvestis',

  bisecting: (hash, left) =>
    `Git parinko vidurį: ${hash}. Liko patikrų: ${left}.`,
  bootCommit: 'Surinkti ir paleisti šį branduolį',
  bootedGood: 'Branduolys pasileido, ekranas veikia.',
  bootedBad: 'Branduolys pasileido, bet ekranas juodas.',
  firstBad: (hash, subject) =>
    `Git nurodo pirmą sugadintą pakeitimą: ${hash} „${subject}“.`,

  labTab: 'Jūsų terminalas',
  onHost: 'Jūsų kompiuteryje',
  inVm: 'Virtualiojoje mašinoje',
  copy: 'Kopijuoti',
  copied: 'Nukopijuota',
  pasteOutput: 'Įklijuokite išvestį čia',
  pasteStaysHere: 'Tekstą tikrina pats puslapis, jis niekur nesiunčiamas.',
  verifyOutput: 'Tikrinti išvestį',

  blockUnknown: name => `Bloko „${name}“ žemėlapyje nėra.`,
  noPractice: 'Šiame žingsnyje tokio veiksmo nėra.',
  routeFinished: 'Kelias jau nueitas iki galo.',
  wrongTurn: (from, to) => `Po „${from}“ dar ne „${to}“. Kas eina tarp jų?`,
  routeUnfinished: left => `Kelias nebaigtas, liko žingsnių: ${left}.`,
  notRun: 'Užpildykite tarpus ir paspauskite „Paleisti“.',
  commitNotTested: 'Dabar git tikrina kitą pakeitimą.',
  bisectUnfinished: left => `Kaltininkas dar nerastas, liko patikrų: ${left}.`,
  wrongCulprit: hash =>
    `Pakeitimas ${hash} nekaltas: vienas iš atsakymų good arba bad buvo klaidingas. Atšaukite ėjimą ir palyginkite su tuo, ką parodė ekranas.`,
  notReported:
    'Įvykdykite komandas, įklijuokite išvestį ir spauskite „Tikrinti išvestį“.',
}
