import type { LessonTexts } from '../../../../lesson/dsl'
import type lesson from './lesson'

export default {
  title: 'Patch. Sending your work to the kernel',
  summary:
    'The letter, the people and the rules that bring code into the kernel.',
  preview: {
    alt: 'Diagram: a patch, a small block of changes, passes the mailing list and reviewers and takes its place in the big kernel',
  },
  labels: {
    'layer:user': { name: 'Discussion' },
    'layer:kernel': { name: 'The way into the kernel' },
    you: { name: 'Your patch', note: 'one change' },
    list: { name: 'Mailing list', note: 'open discussion' },
    maintainer: { name: 'Maintainer', note: 'owns the topic' },
    subsystem: { name: 'Subsystem tree', note: 'waits for the merge window' },
    mainline: { name: 'mainline', note: 'the main tree' },
    'slot:subject': { name: 'The subject' },
    'slot:body': { name: 'The description' },
    'slot:sign': { name: 'The signature' },
    'slot:to': { name: 'To whom?' },
    'run:unsigned': {
      name: 'No Signed-off-by, no merge. With this line you confirm your right to give the code.',
    },
    'run:lost': {
      name: 'Linus does not sort patches from newcomers. get_maintainer.pl names the right people and list.',
    },
    'run:vague': {
      name: 'The subject must show the subsystem, the driver and what changes.',
    },
    'run:no-why': { name: 'The code shows what changed. Write why.' },
    'run:applied': {
      name: 'Accepted. Your name stays in the history of the kernel.',
    },
  },
  steps: {
    'by-mail': {
      title: 'Everything goes by mail',
      body: `A **patch** is a file with one change and an explanation. For the main kernel it is sent as a letter to a [[list|mailing list]], not as a pull request.

One change, one patch. Bigger work is split into a series: 1/3, 2/3, 3/3.`,
    },
    people: {
      title: 'Who reads it',
      body: `Each part of the kernel has a **maintainer**. [[maintainer|This person]] reads the patch, asks questions and wants things fixed.

When all is well, the patch gets into the [[subsystem|tree of its topic]], and in the next merge window into the [[mainline|main one]]. It is the same road as in the kernel release lesson.`,
      more: {
        title: 'What a pull request in Aurora needs',
        body: `First check that nobody is working on it already. Then:

- green automatic checks;
- a run on a real Mac: the model, the exact commit and the result;
- a review by another member.

The description has four lines: What, Tested, Risk, Not yet. Code decides by what the hardware reports, not by the model name. All the rules: github.com/aurora-silicon/agent-guidelines`,
      },
    },
    aurora: {
      title: 'Aurora Silicon is shorter',
      body: `There are no letters here. You open a **pull request** on GitHub to the branch main, and another member of the project reviews it.

But a run on a real Mac is required. The description says which model you tested and what came out.`,
    },
    review: {
      title: 'You got an answer',
      body: 'There are five remarks. Two are about style, one is about a bug, and two you did not understand.',
    },
    tools: {
      title: 'Two helpers before you send',
      body: `The kernel source comes with ready programs:

- **checkpatch.pl** checks the form: indents, line length, the signature;
- **get_maintainer.pl** looks at the files you changed and names the people to write to.

You also need a **Signed-off-by** line with your name. It confirms that you have the right to give this code away.`,
    },
    send: {
      title: 'Send the patch',
      body: `You fixed the bug from the probe lesson: the driver returned 0 when the clock was not there yet. Put the letter together.`,
    },
    ai: {
      title: 'AI and project rules',
      body: `Projects have different rules, and they must be respected:

- **Aurora Silicon** allows AI. But commits and pull requests do not mention it.
- **The main kernel** allows assistants but asks you to be open about them.
- **Asahi Linux** broadly forbids generative AI. Such code is not sent there.

Everywhere a **human** adds Signed-off-by and answers for the code. So you have to understand it.`,
    },
    summary: {
      title: 'What to remember',
      body: `- Subject: “subsystem: driver: what changes”.
- The description answers “why”.
- Signed-off-by is your promise, not politeness.
- For a new device the series goes like this: first the device tree description (dt-bindings), then the driver, and the model files last.`,
    },
  },
  annotations: {},
  quizzes: {
    'got-remarks': {
      question: 'What do you do?',
      options: {
        'give-up': 'Give up: they did not like the patch',
        'version-two': 'Ask about the unclear ones, fix it and send [PATCH v2]',
        argue: 'Send the same patch again',
      },
      explain:
        'Remarks mean that somebody **read** your patch. It is the normal way of working, and experienced developers get to a tenth version too. Say in v2 what has changed.',
      wrong: {
        'give-up': 'The bad sign is silence, not remarks.',
        argue:
          'If you disagree, explain why. Resending without an answer is rude.',
      },
    },
  },
  tasks: {
    send: {
      prompt: 'Put together a letter that the maintainer will accept.',
      goals: {
        clean: 'checkpatch found no errors',
        applied: 'The maintainer applied the patch',
      },
      hints: [
        'Read the maintainer’s answer: it says what is missing.',
        'A good description starts with what goes wrong.',
        'The right fragments are outlined.',
      ],
      solvedNote:
        'A subject, a reason, a signature and the right people. No more secrets.',
    },
  },
} satisfies LessonTexts<typeof lesson>
