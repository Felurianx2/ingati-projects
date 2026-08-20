// Extraído de "Guide de mise en plan avec AutoCAD — Génie Routier"
// Aide-mémoire Croquis et Plans (13 août 2010). Estrutura fixa do template
// de checklist usado em todo projeto novo.

export interface ChecklistItem {
  id: string;
  label: string;
}

export interface ChecklistGroup {
  label?: string; // ex: "Plan" / "Profil" quando a seção se divide
  items: ChecklistItem[];
}

export interface ChecklistSection {
  id: string;
  order: number;
  title: string;
  groups: ChecklistGroup[];
}

export const CHECKLIST_TEMPLATE: ChecklistSection[] = [
  {
    id: 'dessins',
    order: 1,
    title: '1. Dessins',
    groups: [
      {
        items: [
          { id: 'dessins-1', label: 'Présentation générale, uniformité 2,5 en paperspace' },
          { id: 'dessins-2', label: 'Cotations' },
          { id: 'dessins-3', label: 'Dimensions exactes' },
        ],
      },
    ],
  },
  {
    id: 'titre',
    order: 2,
    title: '2. Titre du dessin',
    groups: [{ items: [{ id: 'titre-1', label: 'Signification et orthographe' }] }],
  },
  {
    id: 'dessins-reference',
    order: 3,
    title: '3. Dessins de référence',
    groups: [{ items: [{ id: 'ref-1', label: 'Xref' }] }],
  },
  {
    id: 'notes',
    order: 4,
    title: '4. Notes',
    groups: [
      {
        items: [
          { id: 'notes-1', label: 'Références dans le dessin — Xref' },
          { id: 'notes-2', label: 'Orthographe' },
        ],
      },
    ],
  },
  {
    id: 'legende',
    order: 5,
    title: '5. Légende',
    groups: [{ items: [{ id: 'legende-1', label: 'Présence de tous les symboles du schéma' }] }],
  },
  {
    id: 'cartouche',
    order: 6,
    title: '6. Cartouche',
    groups: [
      {
        items: [
          {
            id: 'cartouche-1',
            label:
              'Logo ou nom du client, logo INGATI, titre du document, échelle, no projet, préparé par, vérifié par, date, sceau',
          },
          { id: 'cartouche-2', label: 'Cartouche standard' },
          { id: 'cartouche-3', label: 'Adresse de INGATI' },
        ],
      },
    ],
  },
  {
    id: 'standards',
    order: 7,
    title: '7. Standards dessins',
    groups: [
      {
        items: [
          { id: 'standards-1', label: 'Alignement — Station' },
          { id: 'standards-2', label: 'Symbole' },
          { id: 'standards-3', label: 'Position du nord' },
        ],
      },
    ],
  },
  {
    id: 'generalites',
    order: 8,
    title: '8. Généralités',
    groups: [
      {
        items: [
          { id: 'gen-1', label: 'Nord' },
          { id: 'gen-2', label: 'Émission ou estampe' },
          { id: 'gen-3', label: 'Sceau' },
          { id: 'gen-4', label: 'Titres' },
          { id: 'gen-5', label: 'Légende' },
          { id: 'gen-6', label: 'Jeu de feuilles' },
          { id: 'gen-7', label: 'Nom de rue 5,0 mm (poser au double de l’échelle)' },
          { id: 'gen-8', label: 'Mise en page sauvegardée' },
          { id: 'gen-9', label: 'Note — voir feuillet pour le rappel des plans' },
          { id: 'gen-10', label: 'Tous les textes sont de style Standard avec la police Arial' },
          { id: 'gen-11', label: 'Hauteur de texte 2,5 mm (en général)' },
          { id: 'gen-12', label: 'Ltscale = 1' },
          { id: 'gen-13', label: 'Psltscale = 0' },
          {
            id: 'gen-14',
            label:
              'Xref — Existant (tramé 134); Proposé en noir (1@10, imprimer en noir et blanc quand c’est un plan)',
          },
          { id: 'gen-15', label: 'Orthophoto 70% illuminée' },
        ],
      },
    ],
  },
  {
    id: 'etat-des-lieux',
    order: 9,
    title: '9. État des lieux',
    groups: [
      {
        items: [
          { id: 'etat-1', label: 'Toute l’information aérienne et souterraine' },
          { id: 'etat-2', label: 'Identification des axes proposés — Stations' },
          { id: 'etat-3', label: 'Identification des limites des travaux' },
          { id: 'etat-4', label: 'Identification des limites de l’emprise' },
          { id: 'etat-5', label: 'Xref — Existant (tramé 134)' },
          { id: 'etat-6', label: 'Xref — Topographie existante' },
          { id: 'etat-7', label: 'Xref — Emprise existante' },
          {
            id: 'etat-8',
            label: 'Xref — Services publics existants (Bell, gaz, Hydro, Allstream, CSDM, Vidéotron, etc.)',
          },
          { id: 'etat-9', label: 'Xref — Services existants (égout, aqueduc, refoulement)' },
          {
            id: 'etat-10',
            label:
              'Chaînages (OFF: P-GEO-TEXTE), (Layer: P-Geo-Ligne de Référence = couleur 1)',
          },
          { id: 'etat-11', label: 'Toutes les couches sont en noir' },
        ],
      },
    ],
  },
  {
    id: 'geometrie',
    order: 10,
    title: '10. Géométrie',
    groups: [
      {
        label: 'Plan',
        items: [
          { id: 'geo-1', label: 'Ceci représente une vue aérienne du projet' },
          { id: 'geo-2', label: 'Toutes les couches souterraines sont à OFF' },
          { id: 'geo-3', label: 'Cotation des voies' },
          { id: 'geo-4', label: 'Tableau descriptif des courbes' },
          { id: 'geo-5', label: 'Tableau de coordonnées pour implantation' },
          {
            id: 'geo-6',
            label:
              'Xref — Existant (Layer: tout = couleur 134) (OFF: ***-SIG-MARQ-***, ***-TOP-CH-Pente***)',
          },
          { id: 'geo-7', label: 'Xref — Géométrie (OFF: ***-SIG-MARQ-***)' },
          { id: 'geo-8', label: 'Xref — Chaînage' },
        ],
      },
    ],
  },
  {
    id: 'construction',
    order: 11,
    title: '11. Construction',
    groups: [
      {
        label: 'Plan',
        items: [
          { id: 'const-1', label: 'Cotation de chaussée' },
          { id: 'const-2', label: 'Notes sous forme de tableau — Trait de scie, raccord à l’existant' },
          { id: 'const-3', label: 'Notes sous forme de tableau — Trottoir, bordure et chasse-roue' },
          {
            id: 'const-4',
            label: 'Notes sous forme de tableau — Regard/puisard à ajuster, enlever ou déplacer',
          },
          { id: 'const-5', label: 'Notes sous forme de tableau — Planage, enlèvement ou correction du pavage' },
          { id: 'const-6', label: 'Notes sous forme de tableau — Dalle de béton proposée ou à enlever' },
          { id: 'const-7', label: 'Notes sous forme de tableau — Clôture, glissière' },
        ],
      },
      {
        label: 'Profil',
        items: [
          { id: 'const-8', label: 'Massif' },
          { id: 'const-9', label: 'Culée' },
          { id: 'const-10', label: 'Ligne d’infrastructure' },
          { id: 'const-11', label: 'Xref — Existant (tramé 134)' },
          { id: 'const-12', label: 'Xref — Géométrie' },
          { id: 'const-13', label: 'Xref — Chaînage (OFF: P-GEO-TEXTE)' },
          {
            id: 'const-14',
            label:
              'Xref — Pavage à enlever: trame de style "DOT" couleur 251, échelle de trame à 0,5 pour une échelle de 1:500',
          },
        ],
      },
    ],
  },
  {
    id: 'presentation',
    order: 12,
    title: '12. Présentation',
    groups: [
      {
        items: [
          { id: 'pres-1', label: 'Hauteur de texte uniforme (2,5 mm)' },
          { id: 'pres-2', label: 'Style de cote uniforme (standard Arial)' },
          { id: 'pres-3', label: 'Axes de coordonnées (si nécessaire)' },
          { id: 'pres-4', label: 'Nord' },
          { id: 'pres-5', label: 'Type de ligne (Ltscale)' },
          { id: 'pres-6', label: 'Plan à l’échelle indiquée' },
          { id: 'pres-7', label: 'Nom des axes routiers (aucun)' },
        ],
      },
    ],
  },
  {
    id: 'drainage',
    order: 13,
    title: '13. Drainage',
    groups: [
      {
        label: 'Plan',
        items: [
          { id: 'drain-1', label: 'Conduite' },
          { id: 'drain-2', label: 'Sens d’écoulement' },
          { id: 'drain-3', label: 'Numérotation des regards' },
          { id: 'drain-4', label: 'Numérotation des puisards' },
          { id: 'drain-5', label: 'Raccordement des puisards' },
        ],
      },
      {
        label: 'Profil',
        items: [
          { id: 'drain-6', label: 'Type de regard' },
          { id: 'drain-7', label: 'Numérotation des regards' },
          { id: 'drain-8', label: 'Chaînage des regards' },
          { id: 'drain-9', label: 'Radiers amont et aval' },
          { id: 'drain-10', label: 'Annotation du terrain naturel' },
          { id: 'drain-11', label: 'Annotation des fossés' },
          { id: 'drain-12', label: 'Annotation des conduites' },
        ],
      },
    ],
  },
  {
    id: 'verification',
    order: 14,
    title: '14. Vérification des critères de conception',
    groups: [
      {
        items: [
          { id: 'verif-1', label: 'Vérification complète selon le formulaire F04-7A' },
        ],
      },
    ],
  },
];

export const TOTAL_CHECKLIST_ITEMS = CHECKLIST_TEMPLATE.reduce(
  (total, section) => total + section.groups.reduce((s, g) => s + g.items.length, 0),
  0,
);
