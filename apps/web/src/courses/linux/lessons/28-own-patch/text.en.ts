import type { LessonTexts } from '../../../../lesson/dsl'
import type lesson from './lesson'

export default {
  title: 'Own patch. A change ready to send',
  summary: 'We turn our line into a patch and pass the kernel check.',
  preview: {
    alt: 'Diagram: an own patch, a glowing block leaves a transparent cube and moves through a checking gate to a slot in a large wall',
  },
  labels: {
    change: { name: 'init/main.c', note: 'your change' },
    commit: { name: 'git commit', note: 'change and reason' },
    patch: { name: '0001.patch', note: 'the ready file' },
    check: { name: 'checkpatch.pl', note: 'checks the form' },
    'cmd:name': {
      name: 'Check that git knows your name and email. They go into the signature.',
    },
    'cmd:commit': {
      name: 'An editor opens. The first line is the subject, then an empty line and the description. The -s option adds Signed-off-by for you.',
    },
    'cmd:format': { name: 'Make the patch file. It appears in ~/kernel-lab.' },
    'cmd:check': { name: 'Check it with the tool the kernel developers use.' },
    'run:unsigned': {
      name: 'The signature is missing. Run git commit --amend -s and add a description if there is none. Then repeat format-patch.',
    },
    'run:no-why': {
      name: 'There is a subject but no description. Run git commit --amend and write why the change is needed. Then repeat format-patch.',
    },
    'run:warnings': {
      name: 'The check has remarks about the code. The ERROR and WARNING lines explain them. Most often there are spaces instead of a tab. After the fix: git commit -a --amend and format-patch again.',
    },
    'run:clean': {
      name: 'No errors and no warnings. The patch has the right form.',
    },
    'run:unknown': {
      name: 'This is not the output of checkpatch.pl: it always has a line “total: … lines checked”. Run the commands from the folder ~/kernel-lab/linux.',
    },
  },
  steps: {
    'from-change': {
      title: 'There is a change, now a patch',
      body: `Right now [[change|your line]] lives only on your disk. For others to read it, it needs a reason and a signature.

This is the way from the patch lesson, but with real code.`,
    },
    make: {
      title: 'Make the patch',
      body: `The subject can be: **init: greet from my own kernel**. Write the description yourself: one sentence about why it is needed.

This is a training patch, do not send it anywhere.`,
    },
    next: {
      title: 'You went full circle',
      body: `A module, a crash, your own kernel, a patch. You did all of it yourself. Next comes a real task:

- find your model in github.com/aurora-silicon/hardware-validation and test what nobody has tested yet;
- take a pull request by somebody else, build it and write what happened;
- fix something small: a typo, a message, a device tree entry.

Before a test boot on a real Mac, make sure you can return to the working kernel.`,
    },
  },
  annotations: {},
  tasks: {
    make: {
      prompt: 'Make the patch and paste the output of checkpatch.pl.',
      goals: { clean: 'No errors and no warnings' },
      hints: [
        'It needs a subject, an empty line, a description and a signature.',
        'If you changed the commit, make the patch file again.',
        'The output should contain “total: 0 errors, 0 warnings”.',
      ],
      solvedNote: 'A real patch differs only in being useful.',
    },
  },
} satisfies LessonTexts<typeof lesson>
