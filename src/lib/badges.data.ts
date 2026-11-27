// Badge definitions, shared by server code and the UI.
export const BADGES = [
  { code: 'prvi-koraci', title: 'Prvi koraci', text: '10 točnih odgovora', icon: 'flag' },
  { code: 'stotka', title: 'Stotka', text: '100 točnih odgovora', icon: 'hundred' },
  { code: 'niz-7', title: 'Niz od 7', text: '7 dana vježbe zaredom', icon: 'flame' },
  { code: 'savrsen-izazov', title: 'Savršen izazov', text: '20/20 u tjednom izazovu', icon: 'star' },
  { code: 'pobjednik-tjedna', title: 'Pobjednik tjedna', text: '1. mjesto na tjednoj ljestvici', icon: 'crown' },
  { code: 'specijalist', title: 'Specijalist', text: '50 točnih u jednoj kategoriji', icon: 'target' },
  { code: 'lovac-na-greske', title: 'Lovac na greške', text: '25 pitanja izbačenih iz Mojih grešaka', icon: 'search' },
  { code: 'brzi-prsti', title: 'Brzi prsti', text: '10 točnih zaredom, svaki brži od 5 s', icon: 'bolt' },
] as const;

export type BadgeCode = (typeof BADGES)[number]['code'];
export type EarnedBadge = { code: BadgeCode; title: string; text: string };
