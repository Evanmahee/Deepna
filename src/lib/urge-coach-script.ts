export type UrgeCoachStep = {
  id: string;
  text: string;
  subtext?: string;
  buttonLabel?: string;
};

export function buildUrgeCoachSteps(counterLabel: string): UrgeCoachStep[] {
  const label = counterLabel.trim() || "cette habitude";

  return [
    {
      id: "intro",
      text: `L'envie de « ${label} » monte. On va la traverser ensemble.`,
      subtext: "Tu n'as rien à prouver. Juste tenir quelques instants.",
      buttonLabel: "Je suis prêt",
    },
    {
      id: "ground-5",
      text: "Nomme 5 choses que tu vois autour de toi.",
      subtext: "Dans ta tête ou à voix basse : mur, lumière, main, écran…",
      buttonLabel: "C'est fait",
    },
    {
      id: "ground-4",
      text: "4 choses que tu entends.",
      subtext: "Même les bruits faibles : ventilation, voix au loin, ton souffle.",
      buttonLabel: "C'est fait",
    },
    {
      id: "ground-3",
      text: "3 choses que tu peux toucher.",
      subtext: "Texture du vêtement, chaise, sol sous tes pieds.",
      buttonLabel: "C'est fait",
    },
    {
      id: "ground-2",
      text: "2 odeurs — ou 2 sensations dans ton corps.",
      subtext: "Épaules tendues, ventre, chaleur, froid…",
      buttonLabel: "C'est fait",
    },
    {
      id: "ground-1",
      text: "1 chose que tu goûtes — ou une gorgée d'eau si tu en as.",
      buttonLabel: "C'est fait",
    },
    {
      id: "box-breath",
      text: "Respiration carrée : inspire 4 s, retiens 4 s, expire 4 s, retiens 4 s.",
      subtext: "Fais 3 cycles. Laisse ton corps ralentir.",
      buttonLabel: "3 cycles terminés",
    },
    {
      id: "urge-surf",
      text: "Observe l'envie comme une vague — elle monte, puis redescend.",
      subtext: "Tu n'as pas besoin d'agir. Note où tu la sens : gorge, poitrine, ventre…",
      buttonLabel: "Je l'observe",
    },
    {
      id: "countdown",
      text: "Dernière étape : compte à rebours de 30 à 0, lentement.",
      subtext: "Chaque nombre = une seconde de plus sans céder.",
      buttonLabel: "Comptage terminé",
    },
    {
      id: "check",
      text: "L'envie est-elle encore forte ?",
      subtext: "Pas de jugement — sois honnête avec toi-même.",
      buttonLabel: "Ça va mieux",
    },
  ];
}

export const URGE_COACH_STILL_STRONG_STEP: UrgeCoachStep = {
  id: "still-strong",
  text: "C'est normal. L'envie peut durer 5 à 10 minutes puis faiblir.",
  subtext: "Bois de l'eau, change de pièce, ou refais une respiration. Tu tiens.",
  buttonLabel: "OK, je continue",
};

export const URGE_COACH_DONE_STEP: UrgeCoachStep = {
  id: "done",
  text: "Bien joué. Tu viens de traverser le pic sans céder.",
  subtext: "L'envie reviendra peut-être — mais tu viens de prouver que tu peux la laisser passer.",
};

export type UrgeCoachUserIntent = "advance" | "better" | "still_strong" | "chat";

export function parseUrgeCoachUserIntent(
  message: string,
  stepId: string,
): UrgeCoachUserIntent {
  const m = message
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");

  if (!m) return "chat";

  if (stepId === "check") {
    if (/(mieux|passe|faible|ok|calme|tenu|gere|ca va|mieux)/.test(m)) return "better";
    if (/(fort|dur|difficile|envie|tent|encore|creve|aide)/.test(m)) return "still_strong";
    return "chat";
  }

  if (
    /^(c'?est fait|cest fait|fait|ok|oui|ouais|d'?accord|dac|termine|pret|go|suivant|continu|next|done|valide|k|yes|yep)$/.test(
      m,
    ) ||
    /(c'?est fait|termine|j'?ai fini|fini|d'?accord)/.test(m)
  ) {
    return "advance";
  }

  return "chat";
}

const COACH_SHORT_ACKS = [
  "Je suis là. Dis « c'est fait » quand tu veux passer à la suite.",
  "Prends ton temps — tape « c'est fait » ou appuie sur Continuer.",
  "On avance quand tu es prêt·e.",
];

export function coachReplyToUserMessage(
  stepId: string,
  message: string,
  counterLabel: string,
  turnOnStep = 0,
): string {
  const m = message.trim();
  if (!m) return "Écris-moi ce que tu ressens — même un mot suffit.";

  const lower = m
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
  const label = counterLabel.trim() || "cette habitude";

  if (/^\?+$/.test(lower)) {
    return "Pas de souci. Fais l'exercice à ton rythme, puis dis « c'est fait » pour continuer.";
  }

  if (turnOnStep > 0) {
    return COACH_SHORT_ACKS[turnOnStep % COACH_SHORT_ACKS.length]!;
  }

  if (stepId === "check") {
    if (/(mieux|passe|faible|ok|calme)/.test(lower)) {
      return "Super. Tu viens de laisser passer le pic — c'est exactement ça qu'on entraîne.";
    }
    if (/(fort|dur|envie|tent)/.test(lower)) {
      return "Merci d'être honnête. Ça peut durer encore quelques minutes — on tient la vague ensemble.";
    }
    return "Dis-moi si c'est encore fort, ou « ça va mieux » si ça retombe.";
  }

  if (/(difficile|dur|fort|envie|tent|craving|tentation)/.test(lower)) {
    return `L'envie de « ${label} » peut être intense — c'est normal. Elle monte, puis redescend.`;
  }

  if (/(peur|anx|stress|panique)/.test(lower)) {
    return "Le stress amplifie l'envie. Respire lentement : tu n'as pas à décider tout de suite.";
  }

  if (/(seul|solitude|personne)/.test(lower)) {
    return "Tu n'es pas seul·e. Écrire aide déjà à dégonfler la pression.";
  }

  if (/(merci|thanks)/.test(lower)) {
    return "Avec plaisir. Dis « c'est fait » quand tu es prêt·e pour la suite.";
  }

  if (/(d'?accord|dac|ok|oui)/.test(lower)) {
    return "Parfait. On enchaîne quand tu veux — « c'est fait » ou Continuer.";
  }

  const stepReplies: Record<string, string> = {
    intro: "Merci. On y va pas à pas — réponds ici si tu en as besoin.",
    "ground-5": "Note 5 choses visibles autour de toi. Ça aide à sortir de l'autopilote.",
    "ground-4": "Écoute 4 sons, même discrets.",
    "ground-3": "Touche 3 textures près de toi.",
    "ground-2": "2 sensations dans ton corps, sans juger.",
    "ground-1": "1 goût, ou une gorgée d'eau si tu peux.",
    "box-breath": "Inspire 4 s, retiens 4 s, expire 4 s — 3 cycles.",
    "urge-surf": "Observe l'envie comme une vague : elle monte, puis redescend.",
    countdown: "Compte lentement de 30 à 0. Chaque seconde compte.",
  };

  return (
    stepReplies[stepId] ??
    "Je te lis. Dis « c'est fait » pour passer à l'étape suivante."
  );
}

export const COACH_ADVANCE_ACK = "Parfait, on continue.";
