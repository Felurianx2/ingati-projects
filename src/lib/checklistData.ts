// Estrutura extraída de "Guide de mise en plan avec AutoCAD — Génie Routier"
// Aide-mémoire Croquis et Plans (13 août 2010). É só o esqueleto (ids/ordem)
// do template de checklist usado em todo projeto novo — o texto de cada
// seção/grupo/item vive nas traduções (src/i18n/locales/*.ts, chaves
// `sections.<id>`, `groupLabels.<key>`, `items.<id>`) para suportar os 4
// idiomas do app. Não mude os `id`s sem atualizar as traduções junto —
// eles são a chave de junção entre esta estrutura e o texto.

export interface ChecklistItem {
  id: string;
}

export interface ChecklistGroup {
  labelKey?: 'plan' | 'profil'; // ver `groupLabels` nas traduções
  items: ChecklistItem[];
}

export interface ChecklistSection {
  id: string;
  order: number;
  groups: ChecklistGroup[];
}

export const CHECKLIST_TEMPLATE: ChecklistSection[] = [
  {
    id: 'dessins',
    order: 1,
    groups: [
      {
        items: [{ id: 'dessins-1' }, { id: 'dessins-2' }, { id: 'dessins-3' }],
      },
    ],
  },
  {
    id: 'titre',
    order: 2,
    groups: [{ items: [{ id: 'titre-1' }] }],
  },
  {
    id: 'dessins-reference',
    order: 3,
    groups: [{ items: [{ id: 'ref-1' }] }],
  },
  {
    id: 'notes',
    order: 4,
    groups: [{ items: [{ id: 'notes-1' }, { id: 'notes-2' }] }],
  },
  {
    id: 'legende',
    order: 5,
    groups: [{ items: [{ id: 'legende-1' }] }],
  },
  {
    id: 'cartouche',
    order: 6,
    groups: [
      {
        items: [{ id: 'cartouche-1' }, { id: 'cartouche-2' }, { id: 'cartouche-3' }],
      },
    ],
  },
  {
    id: 'standards',
    order: 7,
    groups: [
      {
        items: [{ id: 'standards-1' }, { id: 'standards-2' }, { id: 'standards-3' }],
      },
    ],
  },
  {
    id: 'generalites',
    order: 8,
    groups: [
      {
        items: [
          { id: 'gen-1' },
          { id: 'gen-2' },
          { id: 'gen-3' },
          { id: 'gen-4' },
          { id: 'gen-5' },
          { id: 'gen-6' },
          { id: 'gen-7' },
          { id: 'gen-8' },
          { id: 'gen-9' },
          { id: 'gen-10' },
          { id: 'gen-11' },
          { id: 'gen-12' },
          { id: 'gen-13' },
          { id: 'gen-14' },
          { id: 'gen-15' },
        ],
      },
    ],
  },
  {
    id: 'etat-des-lieux',
    order: 9,
    groups: [
      {
        items: [
          { id: 'etat-1' },
          { id: 'etat-2' },
          { id: 'etat-3' },
          { id: 'etat-4' },
          { id: 'etat-5' },
          { id: 'etat-6' },
          { id: 'etat-7' },
          { id: 'etat-8' },
          { id: 'etat-9' },
          { id: 'etat-10' },
          { id: 'etat-11' },
        ],
      },
    ],
  },
  {
    id: 'geometrie',
    order: 10,
    groups: [
      {
        labelKey: 'plan',
        items: [
          { id: 'geo-1' },
          { id: 'geo-2' },
          { id: 'geo-3' },
          { id: 'geo-4' },
          { id: 'geo-5' },
          { id: 'geo-6' },
          { id: 'geo-7' },
          { id: 'geo-8' },
        ],
      },
    ],
  },
  {
    id: 'construction',
    order: 11,
    groups: [
      {
        labelKey: 'plan',
        items: [
          { id: 'const-1' },
          { id: 'const-2' },
          { id: 'const-3' },
          { id: 'const-4' },
          { id: 'const-5' },
          { id: 'const-6' },
          { id: 'const-7' },
        ],
      },
      {
        labelKey: 'profil',
        items: [
          { id: 'const-8' },
          { id: 'const-9' },
          { id: 'const-10' },
          { id: 'const-11' },
          { id: 'const-12' },
          { id: 'const-13' },
          { id: 'const-14' },
        ],
      },
    ],
  },
  {
    id: 'presentation',
    order: 12,
    groups: [
      {
        items: [
          { id: 'pres-1' },
          { id: 'pres-2' },
          { id: 'pres-3' },
          { id: 'pres-4' },
          { id: 'pres-5' },
          { id: 'pres-6' },
          { id: 'pres-7' },
        ],
      },
    ],
  },
  {
    id: 'drainage',
    order: 13,
    groups: [
      {
        labelKey: 'plan',
        items: [{ id: 'drain-1' }, { id: 'drain-2' }, { id: 'drain-3' }, { id: 'drain-4' }, { id: 'drain-5' }],
      },
      {
        labelKey: 'profil',
        items: [
          { id: 'drain-6' },
          { id: 'drain-7' },
          { id: 'drain-8' },
          { id: 'drain-9' },
          { id: 'drain-10' },
          { id: 'drain-11' },
          { id: 'drain-12' },
        ],
      },
    ],
  },
  {
    id: 'verification',
    order: 14,
    groups: [{ items: [{ id: 'verif-1' }] }],
  },
];

export const TOTAL_CHECKLIST_ITEMS = CHECKLIST_TEMPLATE.reduce(
  (total, section) => total + section.groups.reduce((s, g) => s + g.items.length, 0),
  0,
);
