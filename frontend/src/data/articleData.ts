import type { CourseArticle } from "@/types/content";

export const tbcPulmonaireArticle: CourseArticle = {
  id: "article-72",
  courseId: "course-72",
  title: "Tuberculose Pulmonaire Commune",
  subtitle: "Epidemiologie, etiopathogenie, diagnostic, traitement",
  validationNumber: "2005202572",
  lastUpdated: "Mai 2025",
  metadata: {
    source: "Cours commun EE-TCEM",
    version: "2025",
  },
  sections: [
    // ==================== OBJECTIFS ====================
    {
      id: "objectives",
      title: "Liste des objectifs",
      anchor: "objectives",
      content: [
        {
          id: "obj-heading",
          type: "heading1",
          content: "Liste des objectifs",
          anchor: "objectives",
        },
        {
          id: "obj-list",
          type: "numbered-list",
          items: [
            {
              id: "obj-1",
              content:
                "Decrire les caracteristiques epidemiologiques de la tuberculose pulmonaire dans le monde et en Tunisie.",
            },
            {
              id: "obj-2",
              content:
                "Decrire les caracteristiques bacteriologiques de Mycobacterium Tuberculosis.",
            },
            {
              id: "obj-3",
              content:
                "Decrire la pathogenie et la physiopathologie de l'infection tuberculeuse.",
            },
            {
              id: "obj-4",
              content:
                "Decrire les lesions anatomopathologiques elementaires de la tuberculose pulmonaire.",
            },
            {
              id: "obj-5",
              content:
                "Enumerer les facteurs de risque de la tuberculose pulmonaire.",
            },
            {
              id: "obj-6",
              content:
                "Reunir les arguments anamnestiques, cliniques et radiologiques permettant de suspecter une tuberculose pulmonaire evolutive.",
            },
            {
              id: "obj-7",
              content:
                "Decrire les techniques de prelevement bacteriologique permettant le diagnostic d'une tuberculose pulmonaire.",
            },
            {
              id: "obj-8",
              content:
                "Reunir les arguments bacteriologiques necessaires au diagnostic d'une tuberculose pulmonaire.",
            },
            {
              id: "obj-9",
              content:
                "Decrire les formes cliniques de la tuberculose pulmonaire.",
            },
            {
              id: "obj-10",
              content:
                "Etablir les diagnostics differentiels de la tuberculose pulmonaire.",
            },
            {
              id: "obj-11",
              content:
                "Planifier la prise en charge therapeutique de la tuberculose pulmonaire commune pour un nouveau cas, selon le programme national de lutte anti-tuberculeuse (PNLT) en precisant les modalites d'indication, de prescription, de surveillance et d'observance.",
            },
            {
              id: "obj-12",
              content:
                "Decrire les criteres de guerison et d'echec therapeutique de la tuberculose pulmonaire.",
            },
            {
              id: "obj-13",
              content:
                "Indiquer les mesures medico-sociales et legales chez un patient presentant une tuberculose pulmonaire.",
            },
            {
              id: "obj-14",
              content:
                "Preciser les mesures preventives et les indications de la chimioprophylaxie en cas de tuberculose pulmonaire.",
            },
          ],
        },
      ],
    },
    // ==================== INTRODUCTION ====================
    {
      id: "introduction",
      title: "Introduction",
      anchor: "introduction",
      content: [
        {
          id: "intro-heading",
          type: "heading1",
          content: "Introduction",
          anchor: "introduction",
        },
        {
          id: "intro-p1",
          type: "paragraph",
          content:
            "La tuberculose (TBC) est une maladie infectieuse, contagieuse, d'origine bacterienne due a une mycobacterie : Mycobacterium tuberculosis ou bacille de Koch (BK).",
        },
        {
          id: "intro-p2",
          type: "paragraph",
          content:
            "La TBC constitue un probleme de sante publique par la morbidite qu'elle peut entrainer. Il s'agit d'une maladie a declaration obligatoire. L'atteinte pulmonaire est la plus frequente des localisations viscerales de la TBC (70 - 80%).",
        },
        {
          id: "intro-p3",
          type: "paragraph",
          content:
            "La tuberculose pulmonaire commune (TPC) encore appelee tuberculose post-primaire est definie par l'ensemble des manifestations de la tuberculose (TBC) pulmonaire en dehors de la primo-infection.",
        },
      ],
    },
    // ==================== EPIDEMIOLOGIE ====================
    {
      id: "epidemiology",
      title: "EPIDEMIOLOGIE (Objectif 1)",
      anchor: "epidemiology",
      content: [
        {
          id: "epi-heading",
          type: "heading1",
          content: "EPIDEMIOLOGIE (Objectif 1)",
          anchor: "epidemiology",
        },
      ],
      subsections: [
        {
          id: "incidence-mortality",
          title: "1. Incidence-Mortalite",
          anchor: "incidence-mortality",
          content: [
            {
              id: "inc-heading",
              type: "heading2",
              content: "1. Incidence-Mortalite",
              anchor: "incidence-mortality",
            },
          ],
          subsections: [
            {
              id: "world-stats",
              title: "Dans le Monde",
              anchor: "world-stats",
              content: [
                {
                  id: "world-heading",
                  type: "heading3",
                  content: "Dans le Monde",
                  anchor: "world-stats",
                },
                {
                  id: "world-p1",
                  type: "paragraph",
                  content:
                    "La TBC est une maladie endemique, contagieuse, de repartition mondiale. Elle touche de facon inegale les differentes collectivites selon leur niveau socio-economique et medical. Toutefois, on note une recrudescence de la TBC dans les pays ou la prevalence du SIDA est importante.",
                },
                {
                  id: "world-p2",
                  type: "paragraph",
                  content:
                    "Dans le monde et en 2023, on estime que 10,8 millions de personnes ont developpe une tuberculose maladie contre 10,7 millions de personnes en 2022, 10,4 millions de personnes en 2021 et 10,1 millions de personnes en 2020.",
                },
                {
                  id: "world-p3",
                  type: "paragraph",
                  content:
                    "Le taux d'incidence mondial de la tuberculose (nouveaux cas pour 100 000 habitants par an) aurait augmente de 4,6 % entre 2020 et 2023 et soit 129 en 2020 et 134 en 2023.",
                },
                {
                  id: "world-p4",
                  type: "paragraph",
                  content:
                    "En 2023, 55 % des personnes ayant developpe la tuberculose etaient des hommes, 33 % etaient des femmes et 12 % etaient des enfants et des jeunes adolescents.",
                },
                {
                  id: "world-p5",
                  type: "paragraph",
                  content:
                    "Parmi tous les nouveaux cas de tuberculose enregistres en 2023, 86,7% sont survenus dans les 30 pays presentant la plus forte charge de la maladie. Cinq pays representaient 56 % du total mondial : l'Inde (26 %), l'Indonesie (10 %), la Chine (6,8 %), les Philippines (6,8 %) et le Pakistan (6,3 %).",
                },
                {
                  id: "world-p6",
                  type: "paragraph",
                  content:
                    "Le taux de mortalite lie a la tuberculose a diminue en 2023, renforcant la baisse obtenue en 2022 apres 2 annees de hausses pendant la pandemie de COVID-19 (2020 et 2021). En 2023, le taux de mortalite est de 1,25 million de deces (dont 161 000 presentaient egalement une infection a VIH), en baisse par rapport a 2022, ce taux est estime a 1,32 million en 2022, a 1,42 million en 2021 et a 1,40 million en 2020. Il etait de 1,34 million en 2019.",
                },
                {
                  id: "world-p7",
                  type: "paragraph",
                  content:
                    "Ainsi, a l'echelle mondiale, la tuberculose est la 13e cause de mortalite et la deuxieme due a une maladie infectieuse, derriere la COVID-19 et avant le sida.",
                },
              ],
            },
            {
              id: "tunisia-stats",
              title: "En Tunisie",
              anchor: "tunisia-stats",
              content: [
                {
                  id: "tunisia-heading",
                  type: "heading3",
                  content: "En Tunisie",
                  anchor: "tunisia-stats",
                },
                {
                  id: "tunisia-p1",
                  type: "paragraph",
                  content:
                    "La Tunisie est un pays a endemicite intermediaire avec une incidence enregistree en 2023 de 26,3/100.000 habitants. L'incidence de la tuberculose pulmonaire etait de 9,6/100000 et celle de la tuberculose extra-pulmonaire de 16,7/100000 habitants.",
                },
                {
                  id: "tunisia-p2",
                  type: "paragraph",
                  content:
                    "L'etude de l'evolution des chiffres d'incidence de la maladie, estimee a partir des donnees du programme national de lutte contre la tuberculose, a revele une certaine stabilite ces dernieres annees avec des chiffres d'incidence de 29, 27,9 et 28,3 cas /100000 habitants pour les annees 2017, 2018 et 2019 respectivement.",
                },
                {
                  id: "tunisia-p3",
                  type: "paragraph",
                  content:
                    "La pandemie du Covid a ete marquee par une nette diminution de l'incidence de la maladie avec des chiffres d'incidence de 23,5 et 22,4 cas /100000 habitants pour 2020 et 2021, majoritairement expliquee par l'impact du confinement et le renforcement des mesures de protection sur la transmission de la maladie. L'annee 2022 a ete marquee par un retour aux chiffres habituellement enregistres avec une incidence de 27,7/100000 habitants.",
                },
                {
                  id: "tunisia-p4",
                  type: "paragraph",
                  content:
                    "La tuberculose pulmonaire constitue 36,3 % de toutes les formes de la maladie en 2023, alors que la tuberculose extra-pulmonaire represente 63,7% des cas.",
                },
                {
                  id: "tunisia-p5",
                  type: "paragraph",
                  content:
                    "La frequence des formes ganglionnaires est relativement elevee avec un certain declin entre 2017 (18/100.000) et 2023 (11,2/100.000).",
                },
                {
                  id: "tunisia-p6",
                  type: "paragraph",
                  content:
                    "Le Mycobacterium bovis serait responsable de 78,9% des cas de tuberculose ganglionnaire. Ceci serait entre autre, en rapport avec un retard de mise en oeuvre des mesures de lutte contre la tuberculose animale qui est endemique en Tunisie.",
                },
                {
                  id: "tunisia-p7",
                  type: "paragraph",
                  content:
                    "Il existe une variabilite selon les regions, pour l'annee 2023, les gouvernorats de l'Ariana, Manouba, Ben Arous et Tataouine ont rapporte les chiffres d'incidence les plus eleves avec respectivement 53,4 ; 40,6 ; 38,4 et 36,8 cas /100000 habitants.",
                },
                {
                  id: "tunisia-p8",
                  type: "paragraph",
                  content:
                    "En 2023, il y'a eu une notification de 11 nouveaux cas de tuberculose multi-resistante en Tunisie.",
                },
                {
                  id: "tunisia-p9",
                  type: "paragraph",
                  content:
                    "En Tunisie, l'epidemie de VIH etant une epidemie concentree, l'impact de cette maladie sur la tuberculose est donc mineur. En 2023, le nombre de cas de coinfection etait de 11 cas, soit une part relative de 3,5% parmi les nouveaux cas de tuberculose.",
                },
              ],
            },
          ],
        },
        {
          id: "age-gender",
          title: "2. Age-Genre",
          anchor: "age-gender",
          content: [
            {
              id: "age-heading",
              type: "heading2",
              content: "2. Age-Genre",
              anchor: "age-gender",
            },
            {
              id: "age-p1",
              type: "paragraph",
              content:
                "La tuberculose touche surtout les adultes pendant les annees ou ils sont le plus productifs, mais toutes les tranches d'age sont exposees.",
            },
            {
              id: "age-p2",
              type: "paragraph",
              content:
                "La tranche d'age la plus atteinte est celle comprise entre 15-60 ans. La tuberculose pediatrique represente 7.6% de l'ensemble des cas. L'homme est plus atteint que la femme avec un genre ratio de 1,8.",
            },
          ],
        },
        {
          id: "risk-groups",
          title: "3. Groupes a risque (Objectif 5)",
          anchor: "risk-groups",
          content: [
            {
              id: "risk-heading",
              type: "heading2",
              content: "3. Groupes a risque (Objectif 5)",
              anchor: "risk-groups",
            },
            {
              id: "risk-p1",
              type: "paragraph",
              content:
                "Le risque de developper une tuberculose est beaucoup plus eleve chez certaines personnes denommees « groupes a risque » :",
            },
            {
              id: "risk-list",
              type: "list",
              items: [
                {
                  id: "risk-1",
                  content:
                    "Sujets contacts: entourage familial, personnes habitants sous le meme toit (surtout celles dormant dans la meme chambre ou le meme lit)",
                },
                {
                  id: "risk-2",
                  content:
                    "Personnes recemment infectees (dans un delai de 2 ans apres l'infection)",
                },
                {
                  id: "risk-3",
                  content: "Sujets d'age extremes: nourrisson, sujets ages",
                },
                { id: "risk-4", content: "Femmes enceintes" },
                { id: "risk-5", content: "Personnes vivant avec le VIH" },
                {
                  id: "risk-6",
                  content:
                    "Personnes immunodeprimees en raison d'autres problemes medicaux (anti-TNF, corticosteroides systemiques au long cours, chimiotherapie, radiotherapie, diabete, insuffisant renal dialyse, ou en attente de greffe)",
                },
                {
                  id: "risk-7",
                  content:
                    "Personnes en sous-poids (10% ou plus en dessous du poids ideal)",
                },
                {
                  id: "risk-8",
                  content:
                    "Personnes dont la radiographie du thorax montre des anomalies indiquant une tuberculose anterieure",
                },
                { id: "risk-9", content: "Fumeurs" },
                { id: "risk-10", content: "Alcooliques et/ou toxicomanes" },
                {
                  id: "risk-11",
                  content:
                    "Categories sociales vulnerables (personnes vivant en milieu carceral, les sans-abri ou les personnes vivant dans une extreme pauvrete)",
                },
                { id: "risk-12", content: "Personnels soignant exposes" },
                { id: "risk-13", content: "Silicotiques, fibrose pulmonaire" },
              ],
            },
          ],
        },
      ],
    },
    // ==================== BACTERIOLOGIE ====================
    {
      id: "bacteriology",
      title: "BACTERIOLOGIE (Objectif 2)",
      anchor: "bacteriology",
      content: [
        {
          id: "bact-heading",
          type: "heading1",
          content: "BACTERIOLOGIE (Objectif 2)",
          anchor: "bacteriology",
        },
      ],
      subsections: [
        {
          id: "pathogen",
          title: "1. Agent pathogene",
          anchor: "pathogen",
          content: [
            {
              id: "path-heading",
              type: "heading2",
              content: "1. Agent pathogene",
              anchor: "pathogen",
            },
            {
              id: "path-p1",
              type: "paragraph",
              content:
                "Mycobacterium Tuberculosis hominis, le bacille tuberculeux humain (denomme Bacille de Koch) est responsable de la plupart des formes pulmonaires. Plus rarement Mycobacterium bovis (d'origine bovine) ou africanum peut etre en cause.",
            },
          ],
          subsections: [
            {
              id: "habitat",
              title: "Habitat",
              anchor: "habitat",
              content: [
                {
                  id: "hab-heading",
                  type: "heading3",
                  content: "Habitat",
                  anchor: "habitat",
                },
                {
                  id: "hab-p1",
                  type: "paragraph",
                  content:
                    "Mycobacterium Tuberculosis (MT) est une bacterie pathogene strictement humaine. Elle est sensible a certains agents physiques (chaleur, lumiere solaire, rayons X ou UV). MT resiste bien au froid et a la dessiccation et peut demeurer vivant plusieurs jours dans des produits contamines, tels les produits d'expectorations.",
                },
                {
                  id: "hab-p2",
                  type: "paragraph",
                  content:
                    "Il est peu sensible aux acides et bases dilues et aux detergents. En revanche, il est tue rapidement par l'alcool dilue (70°C). L'acido-alcoolo-resistance est une propriete purement tinctoriale et non pas de survie.",
                },
              ],
            },
            {
              id: "morphology",
              title: "Caracteres morphologiques",
              anchor: "morphology",
              content: [
                {
                  id: "morph-heading",
                  type: "heading3",
                  content: "Caracteres morphologiques",
                  anchor: "morphology",
                },
                {
                  id: "morph-p1",
                  type: "paragraph",
                  content:
                    "Mycobacterium Tuberculosis (MT), ou bacille de Koch, comme toutes les mycobacteries, ne prend pas la coloration de Gram, et est capable de conserver la coloration par certaines molecules (fuschine, auramine) en presence d'agents solubilisants tels que l'acide et l'alcool.",
                },
                {
                  id: "morph-p2",
                  type: "paragraph",
                  content:
                    "La coloration de Ziehl Neelsen (a la fushine), ou la coloration a l'auramine, permet de visualiser des bacilles acido-alcoolo-resistants (BAAR) isoles ou groupes en amas, en cordes et torsades.",
                },
              ],
            },
            {
              id: "chemotaxonomy",
              title: "Caracteres chimio-taxonomiques",
              anchor: "chemotaxonomy",
              content: [
                {
                  id: "chemo-heading",
                  type: "heading3",
                  content: "Caracteres chimio-taxonomiques",
                  anchor: "chemotaxonomy",
                },
                {
                  id: "chemo-p1",
                  type: "paragraph",
                  content:
                    "Le genre Mycobacterium se caracterise par la presence d'arabinogalactane et d'acides mycoliques specifiques. Ces acides mycoliques a tres longues chaines sont responsables de l'acido-alcoolo-resistance.",
                },
              ],
            },
            {
              id: "culture",
              title: "Caracteres culturaux",
              anchor: "culture",
              content: [
                {
                  id: "cult-heading",
                  type: "heading3",
                  content: "Caracteres culturaux",
                  anchor: "culture",
                },
                {
                  id: "cult-p1",
                  type: "paragraph",
                  content:
                    "MT est une bacterie a croissance lente (temps moyen de division : 20 heures), aerobie strict, qui ne se developpe pas sur milieux usuels. Il necessite des milieux adaptes a sa croissance, le milieu d'isolement de choix etant celui de Lowenstein-Jensen, milieu solide a l'oeuf coagule.",
                },
                {
                  id: "cult-p2",
                  type: "paragraph",
                  content:
                    "La culture en milieu solide ne se positive qu'au-dela de 3 semaines et donne des colonies caracteristiques verruqueuses, rugueuses en chou-fleur, de couleur creme beige.",
                },
                {
                  id: "cult-p3",
                  type: "paragraph",
                  content: "On distingue 3 groupes de BK :",
                },
                {
                  id: "cult-list",
                  type: "list",
                  items: [
                    {
                      id: "bk-1",
                      content:
                        "BK extra-cellulaire (caverne): 10^8 elements/foyer, multiplication active (20h), pH neutre, se voit au niveau de la paroi ramollie du caseum",
                    },
                    {
                      id: "bk-2",
                      content:
                        "BK intra-cellulaire (macrophage): 10^4-10^5 elements/foyer, multiplication lente, pH acide, se voit au niveau du macrophage",
                    },
                    {
                      id: "bk-3",
                      content:
                        "BK extra-cellulaire des foyers caseeux solides: 10^4-10^5/foyer, multiplication lente a intermittente du fait de la mauvaise oxygenation, pH neutre",
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: "transmission",
          title: "2. Transmission",
          anchor: "transmission",
          content: [
            {
              id: "trans-heading",
              type: "heading2",
              content: "2. Transmission",
              anchor: "transmission",
            },
            {
              id: "trans-p1",
              type: "paragraph",
              content:
                "La TBC est une maladie contagieuse, inter-humaine. La forme pulmonaire est celle qui est responsable de la propagation de la maladie.",
            },
            {
              id: "trans-p2",
              type: "paragraph",
              content:
                "Le reservoir du germe est represente essentiellement par l'homme malade souffrant d'une TBC pulmonaire bacillifere (presence de BK a l'examen direct de l'expectoration). La transmission se fait le plus souvent par voie aerienne. Le malade contagieux, en toussant, en parlant ou en eternuant, emet des gouttelettes riches en BK.",
            },
            {
              id: "trans-p3",
              type: "paragraph",
              content:
                "L'exposition prolongee dans une atmosphere fermee peut conduire a une infection des contacts (habitants d'une meme maison, collegues de travail, personnes frequentant les cafes...). Le risque est maximal pour les habitants d'une meme piece.",
            },
            {
              id: "trans-p4",
              type: "paragraph",
              content:
                "Les autres modes de transmission sont beaucoup moins frequents:",
            },
            {
              id: "trans-list",
              type: "list",
              items: [
                {
                  id: "trans-1",
                  content:
                    "La voie digestive: Mycobacterium bovis est transmis par l'ingestion de lait ou de produits laitiers non pasteurises (lait caille leben) provenant de vaches tuberculeuses, ou par la manipulation de produits animaux contamines",
                },
                {
                  id: "trans-2",
                  content:
                    "La voie cutanee et/ou cutaneo-muqueuse: rare, occasionnee par une blessure de la peau avec un contact direct avec le BK ou par projection (ex: conjonctives)",
                },
              ],
            },
          ],
        },
      ],
    },
    // ==================== PATHOGENIE ====================
    {
      id: "pathogenesis",
      title: "PATHOGENIE (Objectif 3)",
      anchor: "pathogenesis",
      content: [
        {
          id: "patho-heading",
          type: "heading1",
          content: "PATHOGENIE (Objectif 3)",
          anchor: "pathogenesis",
        },
        {
          id: "patho-p1",
          type: "paragraph",
          content:
            "Les BK penetrent dans l'organisme humain le plus souvent par voie aerienne suite a l'inhalation de gouttelettes de salive infectantes emises par un sujet bacillifere lors d'un effort de toux, d'eternuement ou simplement lors de la parole.",
        },
        {
          id: "patho-p2",
          type: "paragraph",
          content:
            "Ils seront rapidement phagocytes par les macrophages alveolaires au sein desquels ils se multiplient formant ainsi une lesion exsudative inflammatoire denommee chancre primaire ou chancre d'inoculation. Ces macrophages infectes migrent vers le ganglion drainant le territoire pulmonaire concerne.",
        },
        {
          id: "patho-p3",
          type: "paragraph",
          content:
            "Au niveau du foyer primaire et du relais ganglionnaire, s'organisent alors des granulomes typiques epithelio-giganto-cellulaires avec necrose caseeuse.",
        },
        {
          id: "patho-p4",
          type: "paragraph",
          content:
            "Sur le plan immunitaire, cette infection s'accompagne d'une reaction d'hypersensibilite retardee de type IV qui ne s'installe qu'apres un delai moyen de 2 semaines a 2 mois.",
        },
        {
          id: "patho-p5",
          type: "paragraph",
          content:
            "L'ensemble de ces evenements physiopathologiques succedant au 1er contact avec le BK constitue ce qu'on appelle la primo-infection tuberculeuse (PIT) ou infection tuberculeuse latente (ITL) qui evolue vers la guerison spontanee dans pratiquement 90% des cas. Toutefois, quelques bacilles intra-macrophagiques persistent a l'etat quiescent sans donner la moindre manifestation pathologique et ceci grace a un etat d'equilibre avec les defenses de l'organisme. Ces bacilles ne passent pas dans les crachats et ne peuvent pas contaminer l'entourage et on parle a ce stade de la phase de latence.",
        },
        {
          id: "patho-p6",
          type: "paragraph",
          content:
            "Dans 5 a 10% des cas, l'evolution se fait vers le stade de TBC maladie. Celle-ci se developpe apres une periode de latence de duree variable, mais le plus souvent dans les 2 premieres annees suivant la primo-infection.",
        },
        {
          id: "patho-p7",
          type: "paragraph",
          content:
            "L'etat d'equilibre peut etre rompu a la suite d'un nouvel apport exterieur de bacilles (surinfection exogene) ou a la suite d'une reactivation des bacteries quiescentes (a l'occasion d'une diminution des defenses immunitaires ou aux ages extremes de la vie : reinfection endogene).",
        },
        {
          id: "patho-p8",
          type: "paragraph",
          content:
            "La TBC maladie se developpe le plus souvent au niveau respiratoire, plus rarement dans des organes a distance par voie systemique.",
        },
        {
          id: "patho-p9",
          type: "paragraph",
          content:
            "Au niveau pulmonaire, les bacilles des lesions initiales se multiplient, le caseum se liquefie et il se forme une cavite ou caverne contenant une grande quantite de BK. Celle-ci s'ouvre dans une bronche de drainage et permet l'essaimage des bacilles par voie bronchogene.",
        },
        {
          id: "patho-p10",
          type: "paragraph",
          content:
            "La TBC pulmonaire commune apparait habituellement des annees, parfois des decennies apres la PIT.",
        },
      ],
    },
    // ==================== ANATOMIE PATHOLOGIQUE ====================
    {
      id: "pathology",
      title: "ANATOMIE PATHOLOGIQUE (Objectif 4)",
      anchor: "pathology",
      content: [
        {
          id: "anat-heading",
          type: "heading1",
          content: "ANATOMIE PATHOLOGIQUE (Objectif 4)",
          anchor: "pathology",
        },
        {
          id: "anat-p1",
          type: "paragraph",
          content:
            "La TBC est responsable d'une lesion elementaire bien caracterisee : le granulome epithelioide et giganto-cellulaire centre par une necrose caseeuse.",
        },
      ],
      subsections: [
        {
          id: "granuloma",
          title: "1. Granulome tuberculoide",
          anchor: "granuloma",
          content: [
            {
              id: "gran-heading",
              type: "heading2",
              content: "1. Granulome tuberculoide",
              anchor: "granuloma",
            },
            {
              id: "gran-p1",
              type: "paragraph",
              content:
                "Ce granulome tuberculoide renferme des cellules geantes multi-nucleees type Langhans (qui correspondent a des macrophages fusionnes), des histiocytes dits epithelioides (qui correspondent a des macrophages actives) et des lymphocytes formant une couronne peripherique entouree d'une couche de fibroblastes.",
            },
            {
              id: "gran-p2",
              type: "paragraph",
              content:
                "Ce granulome est centre par une zone de necrose caseeuse qui constitue l'element pathognomonique de la TBC.",
            },
          ],
        },
        {
          id: "caseous-necrosis",
          title: "2. Necrose caseeuse",
          anchor: "caseous-necrosis",
          content: [
            {
              id: "nec-heading",
              type: "heading2",
              content: "2. Necrose caseeuse",
              anchor: "caseous-necrosis",
            },
            {
              id: "nec-p1",
              type: "paragraph",
              content:
                "L'aspect typique de la necrose caseeuse est obtenu lorsqu'elle est complete. Elle se presente sur le plan macroscopique comme une substance grumeleuse, blanchatre ou grisatre, tres evocatrice de la pate de certains fromages, ce qui lui a valu la denomination de caseum.",
            },
            {
              id: "nec-p2",
              type: "paragraph",
              content:
                "Histologiquement, il s'agit d'une plage de destruction tissulaire d'etendue variee, eosinophile, amorphe, assez homogene et acellulaire.",
            },
            {
              id: "nec-p3",
              type: "paragraph",
              content:
                "La necrose caseeuse peut subir un phenomene de ramollissement, ce qui permet son elimination dans une bronche. Cela conduit a la formation d'une cavite dans le parenchyme pulmonaire, appelee caverne.",
            },
            {
              id: "nec-p4",
              type: "paragraph",
              content:
                "Elle peut egalement evoluer vers l'organisation fibreuse avec la constitution d'un tissu fibreux acellulaire souvent calcifie entourant le foyer caseeux.",
            },
            {
              id: "nec-p5",
              type: "paragraph",
              content:
                "La necrose caseeuse ramollie se presente macroscopiquement comme un bloc necrotique heterogene, jaunatre, mou et grumeleux. Histologiquement, elle est riche en polynucleaires neutrophiles et en BK qui peuvent etre mis en evidence par la coloration de Ziehl-Neelsen.",
            },
            {
              id: "nec-p6",
              type: "paragraph",
              content:
                "La necrose caseeuse peut subir un phenomene de ramollissement, pouvant s'ouvrir dans une bronche de drainage constituant alors des cavites ou cavernes ou evoluer vers l'organisation fibreuse avec la constitution d'un tissu fibreux, acellulaire, souvent calcifie entourant le foyer caseeux.",
            },
          ],
        },
      ],
    },
    // ==================== ETUDE CLINIQUE ====================
    {
      id: "clinical-study",
      title: "ETUDE CLINIQUE (Objectif 6)",
      anchor: "clinical-study",
      content: [
        {
          id: "clin-heading",
          type: "heading1",
          content: "ETUDE CLINIQUE (Objectif 6)",
          anchor: "clinical-study",
        },
      ],
      subsections: [
        {
          id: "discovery",
          title: "1. Circonstances de decouverte",
          anchor: "discovery",
          content: [
            {
              id: "disc-heading",
              type: "heading2",
              content: "1. Circonstances de decouverte",
              anchor: "discovery",
            },
          ],
          subsections: [
            {
              id: "general-signs",
              title: "Signes generaux",
              anchor: "general-signs",
              content: [
                {
                  id: "gen-heading",
                  type: "heading3",
                  content: "Signes generaux",
                  anchor: "general-signs",
                },
                {
                  id: "gen-p1",
                  type: "paragraph",
                  content:
                    "Asthenie, fievre vespero-nocturne, perte de poids, anorexie et amaigrissement qui est rapide et important.",
                },
                {
                  id: "gen-p2",
                  type: "paragraph",
                  content:
                    "L'alteration de l'etat general (AEG): signe frequent, souvent neglige, assez variable, evoluant le plus souvent sur plusieurs semaines, parfois des mois avec une asthenie psychique et physique.",
                },
              ],
            },
            {
              id: "respiratory-signs",
              title: "Signes respiratoires",
              anchor: "respiratory-signs",
              content: [
                {
                  id: "resp-heading",
                  type: "heading3",
                  content: "Signes respiratoires",
                  anchor: "respiratory-signs",
                },
                {
                  id: "resp-list",
                  type: "list",
                  items: [
                    {
                      id: "resp-1",
                      content:
                        "La toux est frequente, seche au debut, puis ramenant une expectoration initialement muqueuse puis purulente et parfois hemoptoique",
                    },
                    {
                      id: "resp-2",
                      content:
                        "Les hemoptysies: sont moins frequentes, mais ont l'avantage d'inquieter les malades et leur entourage, conduisant rapidement a consulter",
                    },
                    {
                      id: "resp-3",
                      content:
                        "La dyspnee et les douleurs thoraciques sont presentes dans les formes tres etendues ou les formes survenant sur poumon prealablement pathologique",
                    },
                  ],
                },
              ],
            },
            {
              id: "incidental-discovery",
              title: "Decouverte fortuite",
              anchor: "incidental-discovery",
              content: [
                {
                  id: "fort-heading",
                  type: "heading3",
                  content: "Decouverte fortuite",
                  anchor: "incidental-discovery",
                },
                {
                  id: "fort-p1",
                  type: "paragraph",
                  content:
                    "Cette eventualite est rare : depistage dans l'entourage d'un tuberculeux, radiographie thoracique systematique chez un immunodeprime, a l'occasion d'un bilan prenuptial ou d'un examen d'embauche. Il ne s'agit pas reellement des formes latentes. L'interrogatoire retrouve souvent des symptomes qui sont restes negliges par le malade.",
                },
              ],
            },
          ],
        },
        {
          id: "clinical-exam",
          title: "2. Examen clinique",
          anchor: "clinical-exam",
          content: [
            {
              id: "exam-heading",
              type: "heading2",
              content: "2. Examen clinique",
              anchor: "clinical-exam",
            },
            {
              id: "exam-sub1",
              type: "heading3",
              content: "Interrogatoire",
            },
            {
              id: "exam-p1",
              type: "paragraph",
              content: "L'interrogatoire precisera:",
            },
            {
              id: "exam-list1",
              type: "list",
              items: [
                {
                  id: "int-1",
                  content:
                    "Le statut vaccinal par le BCG, reaction cutanee tuberculinique",
                },
                {
                  id: "int-2",
                  content:
                    "Les antecedents personnels de TBC quel que soit sa localisation (PIT, pleuresie, TPC,...)",
                },
                {
                  id: "int-3",
                  content:
                    "Le contage tuberculeux dans le milieu familial ou professionnel",
                },
                {
                  id: "int-4",
                  content:
                    "L'existence d'un facteur de risque (terrain favorisant: ethylisme, diabete, corticotherapie au long cours,...)",
                },
              ],
            },
            {
              id: "exam-sub2",
              type: "heading3",
              content: "Examen physique",
            },
            {
              id: "exam-p2",
              type: "paragraph",
              content:
                "L'examen apprecie l'etat general : le poids, la temperature, le degre d'asthenie et de denutrition.",
            },
            {
              id: "exam-p3",
              type: "paragraph",
              content:
                "L'examen pulmonaire est le plus souvent normal contrastant ainsi par sa normalite avec la richesse de la symptomatologie fonctionnelle et l'etendue des lesions radiologiques. En revanche, les formes associees a des degats parenchymateux majeurs peuvent etre a l'origine d'un syndrome de condensation ou un syndrome cavitaire. Il est possible, egalement, de decouvrir un syndrome pleural liquidien ou gazeux en cas de pleuresie ou de pneumothorax associes.",
            },
            {
              id: "exam-p4",
              type: "paragraph",
              content:
                "L'examen extra-thoracique recherche de principe des signes de dissemination : meningite, adenopathies peripheriques, atteinte uro-genitale, osseuse...",
            },
          ],
        },
        {
          id: "thoracic-imaging",
          title: "3. Imagerie thoracique",
          anchor: "thoracic-imaging",
          content: [
            {
              id: "img-heading",
              type: "heading2",
              content: "3. Imagerie thoracique (Objectif 6)",
              anchor: "thoracic-imaging",
            },
          ],
          subsections: [
            {
              id: "chest-xray",
              title: "Radiographie thoracique (F+P)",
              anchor: "chest-xray",
              content: [
                {
                  id: "xray-heading",
                  type: "heading3",
                  content: "Radiographie thoracique (F+P)",
                  anchor: "chest-xray",
                },
                {
                  id: "xray-p1",
                  type: "paragraph",
                  content:
                    "Toute symptomatologie respiratoire persistante doit faire pratiquer une radiographie du thorax. Les anomalies rencontrees au cours de la TP sont polymorphes, souvent evocatrices mais non specifiques.",
                },
                {
                  id: "xray-p2",
                  type: "paragraph",
                  content: "Schematiquement, on decrit:",
                },
                {
                  id: "xray-p3",
                  type: "paragraph",
                  content:
                    "a. Les nodules: C'est l'aspect radiologique elementaire le plus frequent. Il s'agit d'opacites de petite taille (3 a 10 mm de diametre), de forme arrondie ou ovalaire, de contours nets ou flous, isolees ou confluentes.",
                },
                {
                  id: "xray-p4",
                  type: "paragraph",
                  content:
                    "b. Les infiltrats: Ce sont des plages d'opacites generalement inhomogenes, d'etendue variable et mal limitees.",
                },
                {
                  id: "xray-p5",
                  type: "paragraph",
                  content:
                    "c. Les cavernes: Ce sont des opacites excavees, centrees par une clarte gazeuse, de tailles variables, a contours internes generalement reguliers, contenant parfois un niveau hydro-aerique. Une bronche de drainage est parfois observee.",
                },
                {
                  id: "xray-p6",
                  type: "paragraph",
                  content:
                    "L'association de ces opacites est tres evocatrice de TPC, ainsi que leur topographie. Ces lesions siegent preferentiellement au niveau des lobes superieurs (segments apicaux et posterieurs en particulier) et au niveau des segments superieurs des lobes inferieurs (segments du Fowler).",
                },
                {
                  id: "xray-p7",
                  type: "paragraph",
                  content:
                    "d. Les lesions associees: La radiographie peut parfois reveler des lesions associees telles que des opacites ganglionnaires ou pleurales.",
                },
              ],
            },
            {
              id: "ct-scan",
              title: "Tomodensitometrie thoracique",
              anchor: "ct-scan",
              content: [
                {
                  id: "ct-heading",
                  type: "heading3",
                  content: "Tomodensitometrie thoracique",
                  anchor: "ct-scan",
                },
                {
                  id: "ct-p1",
                  type: "paragraph",
                  content:
                    "Elle n'est pas pratiquee de facon systematique. Dans certaines situations posant des problemes de diagnostic, elle permet de mieux caracteriser les images et d'objectiver des lesions invisibles sur la radiographie du thorax.",
                },
                {
                  id: "ct-p2",
                  type: "paragraph",
                  content:
                    "Elle montre des images de verre depoli, des images d'arbre en bourgeon (signes de bronchiolite cellulaire), des nodules centrolobulaires, des condensations alveolaires et/ou des cavernes.",
                },
              ],
            },
          ],
        },
        {
          id: "bacteriology-diagnosis",
          title: "4. Bacteriologie (Objectif 7 et 8)",
          anchor: "bacteriology-diagnosis",
          content: [
            {
              id: "bact-diag-heading",
              type: "heading2",
              content: "4. Bacteriologie (Objectif 7 et 8)",
              anchor: "bacteriology-diagnosis",
            },
            {
              id: "bact-diag-p1",
              type: "paragraph",
              content:
                "Seul l'isolement et l'identification de Mycobacterium Tuberculosis affirme avec certitude le diagnostic.",
            },
            {
              id: "bact-diag-p2",
              type: "paragraph",
              content:
                "La qualite des resultats fournis par l'examen bacteriologique depend en grande partie des conditions de recueil et de transport des prelevements, de leur repetition et de leur conservation. L'utilisation de recipients steriles, a usage unique et a fermeture hermetique est recommandee. Il faut eviter la contamination par l'eau de robinet et tout autre liquide pouvant etre a l'origine d'examen faussement positif. Il ne faut pas ajouter de desinfectant ou de conservateur dans les prelevements.",
            },
            {
              id: "bact-diag-p3",
              type: "paragraph",
              content:
                "Les prelevements respiratoires sont des prelevements pluri-microbiens, necessitant une decontamination.",
            },
          ],
          subsections: [
            {
              id: "samples",
              title: "Prelevements",
              anchor: "samples",
              content: [
                {
                  id: "samples-heading",
                  type: "heading3",
                  content: "Prelevements",
                  anchor: "samples",
                },
                {
                  id: "samples-p1",
                  type: "paragraph",
                  content:
                    "a. Expectorations: L'emission des bacilles etant discontinue, 2 crachats seront preleves 2 jours de suite avant la mise en route du traitement antituberculeux. Il est important de privilegier les produits de l'expectoration spontanee collectee le matin, au reveil et a jeun, le minimum exigible est de 2 ml. A defaut, on aura recours a l'expectoration provoquee ou induite (apres un aerosol de serum physiologique hypertonique et/ou apres une seance de kinesitherapie respiratoire) ou au tubage gastrique.",
                },
                {
                  id: "samples-p2",
                  type: "paragraph",
                  content:
                    "b. Tubage gastrique: En cas de difficulte d'expectoration (enfants et femmes), la recherche de bacilles tuberculeux est menee sur le contenu gastrique. Cet acte consiste a prelever dans l'estomac les secretions bronchiques deglutis inconsciemment pendant le sommeil. Il ne se concoit que chez un malade a jeun, alite depuis la veille au soir et avant le lever. On utilise une sonde a usage unique. Il faut recueillir 5 a 6 ml du liquide gastrique dans un recipient sterile, puis injecter dans l'estomac 20 a 30 ml de serum physiologique sterile, les re-aspirer et les melanger a l'aspiration.",
                },
                {
                  id: "samples-p3",
                  type: "paragraph",
                  content:
                    "c. Prelevements endo-bronchiques (LB, LBA): Ces prelevements sont realises sous controle visuel grace a l'introduction d'un fibroscope qui permet de realiser des prelevements au niveau d'une zone anormale. Ce prelevement sera centrifuge et le culot de centrifugation sera traite comme une expectoration. La fibroscopie etant responsable d'une irritation bronchique, il est important de recueillir les crachats post-fibroscopie, leur taux de positivite etant eleve.",
                },
                {
                  id: "samples-p4",
                  type: "paragraph",
                  content:
                    "d. Aspiration tracheale ou tracheo-bronchique chez les malades intubes: C'est une pratique couramment realisee en reanimation. Elle consiste a introduire une sonde d'aspiration par la canule de tracheotomie et a aspirer les secretions de l'arbre respiratoire. Celles-ci sont adressees au laboratoire ou elles sont manipulees de la meme facon que le crachat.",
                },
                {
                  id: "samples-p5",
                  type: "paragraph",
                  content:
                    "e. Autres prelevements: Si localisations extra-pulmonaires associees: Liquide de ponction pleurale, Biopsie pleurale, bronchique, ganglionnaire, peritonéale,...",
                },
              ],
            },
            {
              id: "identification-techniques",
              title: "Techniques d'identification",
              anchor: "identification-techniques",
              content: [
                {
                  id: "ident-heading",
                  type: "heading3",
                  content: "Techniques d'identification",
                  anchor: "identification-techniques",
                },
                {
                  id: "ident-p1",
                  type: "paragraph",
                  content:
                    "a. Examen direct: L'examen microscopique repose sur la mise en evidence du caractere acido-alcoolo-resistant des mycobacteries par les colorations de Ziehl-Neelsen (fuschine) ou par l'auramine (le bacille devient fluorescent a la lumiere bleue) consideree comme la technique de reference. Un examen direct positif dans un prelevement respiratoire signifie que le patient est contagieux pour son entourage en cas de tuberculose pulmonaire. Le resultat de l'examen direct doit donc etre communique en urgence en cas de positivite pour permettre la mise en place du traitement et des mesures d'isolement. La quantification va mesurer la gravite de la pathologie. L'examen direct n'est pas specifique puisqu'il ne permet pas de distinguer mycobacteries tuberculeuses et non tuberculeuses (tous les BAAR ne sont pas des bacilles de Koch), bacteries vivantes et mortes ayant conserve leur integrite. L'examen direct n'est pas sensible (seuil de detection >= 10^4 bacilles/ml) : un examen direct negatif n'exclut pas la presence de mycobacteries dans le prelevement.",
                },
                {
                  id: "ident-p2",
                  type: "paragraph",
                  content:
                    "b. Amplification genomique (PCR): Le principe de la PCR est l'amplification d'une sequence d'ADN specifique en un nombre suffisant pour qu'elle soit detectable. M. tuberculosis, comme les mycobacteries du complexe M. tuberculosis, comprend une sequence specifique IS6110. La detection directe de M. tuberculosis par PCR est tres specifique, permettant une confirmation diagnostique en quelques heures. Toutefois, elle est peu sensible, notamment en cas d'examen direct negatif. Ainsi une PCR negative a partir d'un prelevement respiratoire n'elimine en aucun cas le diagnostic de tuberculose pulmonaire.",
                },
                {
                  id: "ident-p3",
                  type: "paragraph",
                  content:
                    "c. Culture: Sur milieux solides (Lowenstein-Jensen), les colonies de M. tuberculosis sont eugoniques, verruqueuses, rugueuses en chou fleur, de couleur creme beige. Toutefois, les caracteres morphologiques et culturaux sont insuffisants a eux seuls pour l'identification de l'espece M. tuberculosis. Aussi, la recherche des caracteres biochimiques, et plus recemment le recours aux methodes moleculaires sont necessaires. La culture ameliore les resultats de l'examen direct, son seuil de detection est de 100 bacilles/ml alors que celui de la microscopie est de 10000 BAAR/ml. Cette culture est lente et necessite 3 a 6 semaines. L'utilisation des milieux liquides et des systemes de lecture automatises permet de raccourcir les delais de detection des cultures entre 7 et 12 jours.",
                },
                {
                  id: "ident-p4",
                  type: "paragraph",
                  content:
                    "d. Identification de M. tuberculosis par methodes biochimiques: Ce sont les tests de reference. Ils ne sont applicables qu'aux seules cultures positives sur milieu solide. On reconnait M. tuberculosis par 3 caracteres biochimiques principaux: Test a la niacine ou acide nicotinique positif, Nitrate reductases positive, Catalase thermo-sensible.",
                },
                {
                  id: "ident-p5",
                  type: "paragraph",
                  content:
                    "e. Identification de M. tuberculosis par methodes genotypiques: Les techniques biochimiques etant tres fastidieuses et a haut risque de contamination pour le manipulateur, la plupart des laboratoires utilisent donc les techniques moleculaires par hybridation des sondes nucleiques (Accuprobe, InnoLipa, Hain) pour l'identification des especes de mycobacteries a partir des cultures positives.",
                },
                {
                  id: "ident-p6",
                  type: "paragraph",
                  content:
                    "f. Les tests de detection d'interferon gamma (IGRA): C'est la mesure de l'interferon gamma serique produit par les cellules T circulantes en reponse a des antigenes specifiques du MT. Deux tests sont commercialises: Quantiferon-TB gold in tube et T-SPOT-TB assay. La sensibilite est de 80% et specificite est de 50 a 60%. Il est indique dans le diagnostic de l'infection tuberculeuse latente. Un test positif ne permet pas de faire la difference entre une TBC infection et une tuberculose maladie. Un test negatif n'exclut pas une TBC maladie. Cet examen est utile dans le diagnostic de la tuberculose de l'enfant.",
                },
              ],
            },
          ],
        },
        {
          id: "other-exams",
          title: "5. Autres examens complementaires",
          anchor: "other-exams",
          content: [
            {
              id: "other-heading",
              type: "heading2",
              content: "5. Autres examens complementaires",
              anchor: "other-exams",
            },
            {
              id: "other-list",
              type: "list",
              items: [
                {
                  id: "other-1",
                  content:
                    "La NFS est en general normale, mais peut montrer une leuco-neutropenie ou une anemie inflammatoire",
                },
                {
                  id: "other-2",
                  content: "La VS est souvent moderement elevee",
                },
                {
                  id: "other-3",
                  content:
                    "La serologie VIH est systematique en cas de tuberculose confirmee",
                },
                {
                  id: "other-4",
                  content:
                    "Le dosage de la glycemie de l'azotemie, de l'uricemie et le bilan hepatique sont systematique et rentrent dans le cadre du bilan pre-therapeutique",
                },
                {
                  id: "other-5",
                  content:
                    "L'intradermoreaction (IDR) a la tuberculine n'a pas de place pour le diagnostic positif de la TPC",
                },
              ],
            },
          ],
        },
      ],
    },
    // ==================== FORMES CLINIQUES ====================
    {
      id: "clinical-forms",
      title: "FORMES CLINIQUES (Objectif 9)",
      anchor: "clinical-forms",
      content: [
        {
          id: "forms-heading",
          type: "heading1",
          content: "FORMES CLINIQUES (Objectif 9)",
          anchor: "clinical-forms",
        },
      ],
      subsections: [
        {
          id: "radioclinical-forms",
          title: "1. Formes radio-cliniques",
          anchor: "radioclinical-forms",
          content: [
            {
              id: "radio-heading",
              type: "heading2",
              content: "1. Formes radio-cliniques",
              anchor: "radioclinical-forms",
            },
            {
              id: "radio-p1",
              type: "paragraph",
              content:
                "Pneumonie tuberculeuse: Le debut est brutal, les signes generaux sont intenses avec une fievre elevee, un syndrome de condensation et une opacite homogene systematisee d'allure pneumonique. La confusion diagnostique se fait avec la pneumonie franche lobaire aigue d'autant plus que les bacilloscopies sont negatives au debut, ne se positivant qu'a l'apparition d'une excavation au bout d'une dizaine de jours.",
            },
            {
              id: "radio-p2",
              type: "paragraph",
              content:
                "Bronchopneumonie tuberculeuse: Le tableau clinique est aigu, domine par une fievre elevee, un amaigrissement massif, une toux importante productive et une hemoptysie, associee parfois a une insuffisance respiratoire aigue. La radiographie du thorax montre des nodules isoles ou confluents et des opacites alveolaires non systematisees frequemment excaves. Les BK sont facilement retrouves dans l'expectoration. Ces formes laissent souvent des sequelles importantes malgre la guerison bacteriologique.",
            },
            {
              id: "radio-p3",
              type: "paragraph",
              content:
                "Miliaire tuberculeuse: La miliaire tuberculeuse represente une des formes les plus graves de la tuberculose. Elle est frequemment disseminee a tout l'organisme d'ou l'appellation de tuberculose disseminee. Les facteurs favorisants sont l'age (plus frequente chez le jeune enfant et chez le sujet age) et l'immuno-depression (sujets VIH+, traitements immunosuppresseurs). Le tableau clinique peut etre trompeur avec les signes generaux au 1er plan et l'examen physique est pauvre. La radiographie du thorax est l'element fondamental du diagnostic de miliaire. La miliaire se definit sur la radiographie du thorax par la presence de micronodules de 1 a 3 mm de diametre de contours nets diffus et uniformement repartis a la totalite des champs pulmonaires. Le diagnostic de miliaire est essentiellement radio-clinique. Il faut evaluer le retentissement fonctionnel respiratoire car la miliaire peut constituer une urgence therapeutique majeure en cas d'insuffisance respiratoire aigue.",
            },
            {
              id: "radio-p4",
              type: "paragraph",
              content:
                "Tuberculose minime: Asymptomatique, le tableau se resume a des lesions radiologiques peu etendues faites d'images nodulaires de petites tailles, le plus souvent apicales chez un patient generalement asymptomatique. La radiographie thoracique peut etre normale. Les RBK sont tres souvent negatives. La TDM a un interet majeur pour etayer le diagnostic. Le diagnostic est base sur les cultures ou sur l'examen anatomopathologique par la biopsie d'une lesion qui montre un granulome avec du caseum.",
            },
            {
              id: "radio-p5",
              type: "paragraph",
              content:
                "Tuberculome: Il s'agit d'une lesion encapsulee fibro-caseeuse circonscrite. Les RBK sont negatives. Cette lesion est tres peu evolutive et repond mal au traitement. Le doute diagnostique (ex: cancer du poumon) conduit souvent a la chirurgie.",
            },
            {
              id: "radio-p6",
              type: "paragraph",
              content:
                "Formes etendues: Elles se voient surtout chez les sujets ages, porteurs de plusieurs comorbidites. Les lesions radiologiques sont souvent bilaterales a type de cavernes multiples geantes ou opacites alveolaires non systematisees etendues. L'evolution se fait souvent vers l'insuffisance respiratoire chronique.",
            },
          ],
        },
        {
          id: "terrain-forms",
          title: "2. Formes selon le terrain",
          anchor: "terrain-forms",
          content: [
            {
              id: "terrain-heading",
              type: "heading2",
              content: "2. Formes selon le terrain",
              anchor: "terrain-forms",
            },
            {
              id: "terrain-p1",
              type: "paragraph",
              content:
                "Tuberculose et SIDA: A un stade precoce de l'infection VIH, la presentation clinique de la TBC est sans particularite. L'evolution sous traitement est favorable. Cependant, les effets secondaires du traitement sont souvent frequents. A un stade tardif de l'infection VIH, la TBC se caracterise par une frequence accrue des miliaires, une predominance topographique aux bases, l'absence d'excavation et la frequence des adenopathies mediastinales.",
            },
            {
              id: "terrain-p2",
              type: "paragraph",
              content:
                "Tuberculose et diabete: Le diabete est souvent desequilibre au cours de la TBC, necessitant souvent le recours a l'insuline. Quant a l'influence du diabete sur la TBC, elle peut etre a type de retard de negativation des RBK et un risque accru de rechute.",
            },
            {
              id: "terrain-p3",
              type: "paragraph",
              content:
                "Tuberculose et silicose: La TBC est une complication frequente des pneumoconioses, en particulier des silicoses. Le diagnostic est difficile car les signes cliniques et radiologiques peuvent etre dus aussi bien a la pneumoconiose qu'a la tuberculose. Le traitement est difficile en raison de la mauvaise diffusion des antibiotiques dans le poumon silicotique.",
            },
            {
              id: "terrain-p4",
              type: "paragraph",
              content:
                "Tuberculose du sujet age: La TBC pulmonaire peut etre torpide, dominee par l'AEG. La dyspnee est frequente. Il faut demander une radiographie thoracique meme en l'absence de signes respiratoires, devant toute alteration inexpliquee de l'etat general chez un sujet age.",
            },
            {
              id: "terrain-p5",
              type: "paragraph",
              content:
                "Tuberculose de l'enfant: La maladie se developpe dans 10% des cas dans les 2 ans qui suivent une PIT. Les enfants ages de moins de 5 ans sont le plus a risque de developper la tuberculose maladie. Les adenopathies mediastinales sont presentes dans 50% des cas chez les enfants ages de moins de 5 ans. Il peut s'y associer un trouble de ventilation par compression, fistule ganglionnaire ou granulome endo-bronchique. Pour les enfants ages de plus de 5 ans, il s'agit plutot de tuberculose ganglionnaire cervicale ou de TPC comparable a celle de l'adulte. Les formes disseminees (meningees et miliaires) sont exceptionnelles (se voient surtout chez les nourrissons <= 1 an). Le diagnostic bacteriologique est difficile car il s'agit le plus souvent de forme pauci-bacillaire et de la difficulte du recueil des expectorations. Ainsi, il faut multiplier les prelevements pour augmenter les chances de confirmer le diagnostic. Le diagnostic est base sur la notion de contage tuberculeux, les signes cliniques et l'IDR positive et ou le dosage du Quantiferon (pratique chez les enfants de plus de 5 ans). Ailleurs, la recherche du contaminateur est obligatoire.",
            },
            {
              id: "terrain-p6",
              type: "paragraph",
              content:
                "Tuberculose et cancer: La tuberculose peut revetir le masque d'un cancer comme elle peut s'y associer. Un cancer broncho-pulmonaire peut se developper sur des cicatrices de TBC. Par ailleurs, chez les cancereux la TBC est plus frequemment retrouvee que dans la population generale.",
            },
          ],
        },
      ],
    },
    // ==================== DIAGNOSTIC DIFFERENTIEL ====================
    {
      id: "differential-diagnosis",
      title: "DIAGNOSTIC DIFFERENTIEL (Objectif 10)",
      anchor: "differential-diagnosis",
      content: [
        {
          id: "dd-heading",
          type: "heading1",
          content: "DIAGNOSTIC DIFFERENTIEL (Objectif 10)",
          anchor: "differential-diagnosis",
        },
      ],
      subsections: [
        {
          id: "radiological-dd",
          title: "1. Diagnostic differentiel radiologique",
          anchor: "radiological-dd",
          content: [
            {
              id: "radio-dd-heading",
              type: "heading2",
              content: "1. Diagnostic differentiel radiologique",
              anchor: "radiological-dd",
            },
            {
              id: "radio-dd-p1",
              type: "paragraph",
              content: "a. Devant des opacites cavitaires, on doit evoquer:",
            },
            {
              id: "radio-dd-list1",
              type: "list",
              items: [
                { id: "dd-cav-1", content: "Abces du poumon" },
                { id: "dd-cav-2", content: "Cancer du poumon necrose" },
                { id: "dd-cav-3", content: "Kyste hydatique complique" },
                { id: "dd-cav-4", content: "Infarctus pulmonaire necrose" },
              ],
            },
            {
              id: "radio-dd-p2",
              type: "paragraph",
              content:
                "Le diagnostic est relativement facile dans cette situation, car en cas d'image cavitaire, les crachats purulents habituellement de BK et les frottis sont fortement positifs.",
            },
            {
              id: "radio-dd-p3",
              type: "paragraph",
              content:
                "b. Devant des opacites parenchymateuses non excavees, on evoque:",
            },
            {
              id: "radio-dd-list2",
              type: "list",
              items: [
                {
                  id: "dd-par-1",
                  content:
                    "Une pneumonie a germes pyogenes: En cas de syndrome infectieux aigu, des antibiotiques non specifiques seront prescrits en attendant le resultat des RBK",
                },
                {
                  id: "dd-par-2",
                  content:
                    "Un cancer du poumon: une fibroscopie sera pratiquee au moindre doute apres s'etre assure de la negativite des RBK",
                },
                {
                  id: "dd-par-3",
                  content:
                    "Des sequelles de tuberculose: le diagnostic ne sera retenu qu'apres la negativite des cultures",
                },
              ],
            },
          ],
        },
        {
          id: "histological-dd",
          title: "2. Diagnostic differentiel histologique",
          anchor: "histological-dd",
          content: [
            {
              id: "histo-dd-heading",
              type: "heading2",
              content: "2. Diagnostic differentiel histologique",
              anchor: "histological-dd",
            },
            {
              id: "histo-dd-p1",
              type: "paragraph",
              content:
                "La necrose caseeuse etant specifique de la TBC, le diagnostic differentiel ne se pose que devant un follicule epithelioide et giganto-cellulaire sans necrose caseeuse:",
            },
            {
              id: "histo-dd-list",
              type: "list",
              items: [
                { id: "dd-histo-1", content: "La sarcoidose" },
                {
                  id: "dd-histo-2",
                  content: "Les pneumopathies d'hypersensibilite",
                },
                { id: "dd-histo-3", content: "Les pneumoconioses" },
              ],
            },
          ],
        },
        {
          id: "bacteriological-dd",
          title: "3. Diagnostic differentiel bacteriologique",
          anchor: "bacteriological-dd",
          content: [
            {
              id: "bact-dd-heading",
              type: "heading2",
              content: "3. Diagnostic differentiel bacteriologique",
              anchor: "bacteriological-dd",
            },
            {
              id: "bact-dd-p1",
              type: "paragraph",
              content:
                "La presence de BAAR a l'examen direct ne signifie pas qu'il s'agit de Mycobacterium tuberculosis. En effet il peut s'agir d'une autre mycobacterie (mycobacteriose). Mais c'est le contexte clinique, les donnees de l'examen anatomopathologique et surtout les resultats de la culture qui trancheront.",
            },
          ],
        },
      ],
    },
    // ==================== TRAITEMENT ====================
    {
      id: "treatment",
      title: "TRAITEMENT",
      anchor: "treatment",
      content: [
        {
          id: "treat-heading",
          type: "heading1",
          content: "TRAITEMENT",
          anchor: "treatment",
        },
      ],
      subsections: [
        {
          id: "curative-treatment",
          title: "A. TRAITEMENT CURATIF (Objectif 11 et 13)",
          anchor: "curative-treatment",
          content: [
            {
              id: "cur-heading",
              type: "heading2",
              content: "A. TRAITEMENT CURATIF (Objectif 11 et 13)",
              anchor: "curative-treatment",
            },
          ],
          subsections: [
            {
              id: "treatment-goals",
              title: "1. Buts du traitement",
              anchor: "treatment-goals",
              content: [
                {
                  id: "goals-heading",
                  type: "heading3",
                  content: "1. Buts du traitement",
                  anchor: "treatment-goals",
                },
                {
                  id: "goals-list",
                  type: "list",
                  items: [
                    {
                      id: "goal-1",
                      content: "Obtenir l'amendement des signes cliniques",
                    },
                    { id: "goal-2", content: "Guerir le patient" },
                    {
                      id: "goal-3",
                      content: "Empecher la contamination de l'entourage",
                    },
                    {
                      id: "goal-4",
                      content:
                        "Empecher la selection de bacilles resistants aux anti-tuberculeux",
                    },
                    { id: "goal-5", content: "Prevenir les recidives" },
                  ],
                },
              ],
            },
            {
              id: "treatment-means",
              title: "2. Moyens - Les anti-tuberculeux",
              anchor: "treatment-means",
              content: [
                {
                  id: "means-heading",
                  type: "heading3",
                  content: "2. Moyens - Les anti-tuberculeux",
                  anchor: "treatment-means",
                },
                {
                  id: "means-p1",
                  type: "paragraph",
                  content:
                    "Selon PNLT, 4 anti-tuberculeux essentiels sont utilises dans le traitement de la tuberculose: isoniazide, rifampicine, pyrazinamide, ethambutol.",
                },
                {
                  id: "means-p2",
                  type: "paragraph",
                  content:
                    "L'isoniazide et la rifampicine sont consideres comme majeurs car ils possedent les 4 proprietes suivantes: pouvoir bactericide, concentrations plasmatiques superieures aux C.M.I., bonne diffusion, relative rarete de la resistance.",
                },
                {
                  id: "means-p3",
                  type: "paragraph",
                  content:
                    "Isoniazide (comprime a 100mg) (H): C'est un bactericide agissant sur les BK intra et extra-cellulaires. Dose: 3-5mg/kg/j. Metabolisme hepatique par acetylation. Elimination renale. Effets secondaires: Troubles digestifs, troubles neurologiques (neuropathie peripherique, nevrite optique retro-bulbaire, crises convulsives), troubles psychiques, toxicite hepatique.",
                },
                {
                  id: "means-p4",
                  type: "paragraph",
                  content:
                    "Rifampicine (gelule a 300mg) (R): Le plus bactericide, agissant sur les BK intra et extracellulaires. Dose: 10mg/kg/j. Metabolisme hepatique, elimination essentiellement par voie biliaire. Effets indesirables: Coloration orangee des liquides biologiques (urine, larmes, salives, sueurs), intolerance digestive, atteinte hepatique, manifestations immunoallergiques. Inducteur enzymatique: augmente le metabolisme des AVK et des oestroprogestatifs.",
                },
                {
                  id: "means-p5",
                  type: "paragraph",
                  content:
                    "Pyrazinamide (comprime a 500mg) (Z): Bactericide, agit sur les BK intra-cellulaires (pH acide). Dose: 25-30mg/kg/j. Elimination renale. Effets indesirables: Troubles digestifs, troubles hepatiques, photosensibilite, hyperuricemie. Contre-indications: accident d'hypersensibilite, insuffisance hepatique, goutteux non traite.",
                },
                {
                  id: "means-p6",
                  type: "paragraph",
                  content:
                    "Ethambutol (comprime a 400mg) (E): Bacteriostatique, agit sur les BK intra et extra-cellulaire. Dose: 15-20mg/kg/j. Effets secondaires: nevrite optique retro-bulbaire, neuropathie peripherique. Contre-indications: troubles oculaires ou neurologiques. Elimination urinaire sous forme active.",
                },
                {
                  id: "means-table",
                  type: "table",
                  caption: "Medicaments anti-tuberculeux de premiere intention",
                  headers: [
                    "Medicament",
                    "Presentation",
                    "Posologie/dose maximale",
                  ],
                  rows: [
                    {
                      cells: [
                        { content: "Isoniazide (H)" },
                        { content: "Comprimes (100mg)" },
                        { content: "3-5 mg/kg/j (maximum 300 mg/j)" },
                      ],
                    },
                    {
                      cells: [
                        { content: "Rifampicine (R)" },
                        { content: "Gelules (300mg), Sirop 2%" },
                        { content: "10 mg/kg/j (maximum 600 mg/j)" },
                      ],
                    },
                    {
                      cells: [
                        { content: "Ethambutol (E)" },
                        { content: "Comprimes (400mg)" },
                        { content: "20 mg/kg/j (maximum 1600-2000 mg/j)" },
                      ],
                    },
                    {
                      cells: [
                        { content: "Pyrazinamide (Z)" },
                        { content: "Comprimes (500mg)" },
                        { content: "30 mg/kg/j (maximum 2000-2500 mg/j)" },
                      ],
                    },
                  ],
                },
                {
                  id: "means-p7",
                  type: "paragraph",
                  content:
                    "Regles de prescription: Une seule prise quotidienne suffit. La monotherapie est interdite. Le traitement doit se baser sur l'association de plusieurs antituberculeux. Le traitement est delivre a jeun a distance des repas (au moins 30 mn avant le petit dejeuner).",
                },
              ],
            },
            {
              id: "treatment-modalities",
              title: "3. Modalites du traitement",
              anchor: "treatment-modalities",
              content: [
                {
                  id: "mod-heading",
                  type: "heading3",
                  content: "3. Modalites du traitement anti-tuberculeux",
                  anchor: "treatment-modalities",
                },
                {
                  id: "mod-p1",
                  type: "paragraph",
                  content:
                    "Nouveaux cas de tuberculose pulmonaire: Le regime preconise par le programme national de lutte antituberculeuse (PNLT) est le suivant:",
                },
                {
                  id: "mod-p1b",
                  type: "paragraph",
                  content:
                    "2HRZE/4HR soit 2 mois de traitement quotidien a base d'ADF: HRZE suivi de 4 mois d'ADF: HR soit une duree totale de 6 mois.",
                },
                {
                  id: "mod-p2",
                  type: "paragraph",
                  content:
                    "Miliaire tuberculeuse: Meme traitement que la tuberculose pulmonaire (2HRZE/4HR). Une corticotherapie peut etre prescrite dans les formes dyspneisantes (insuffisance respiratoire aigue) de meme qu'une oxygenotherapie.",
                },
                {
                  id: "mod-p3",
                  type: "paragraph",
                  content:
                    "Tuberculose pleurale: Meme traitement que la tuberculose pulmonaire (2HRZE/4HR). Des ponctions pleurales evacuatrices ainsi qu'une kinesitherapie pleurale sont associees.",
                },
                {
                  id: "mod-p4",
                  type: "paragraph",
                  content:
                    "Meningite tuberculeuse: Le regime preconise par le PNLT est le suivant: 2HRZE/10HR soit 2 mois de HRZE en quotidien suivi de 10 mois de HR en quotidien soit 12 mois de traitement.",
                },
                {
                  id: "mod-p5",
                  type: "paragraph",
                  content:
                    "Tuberculose osteo-articulaire: Le regime preconise par le PNLT est le suivant: 2HRZE/7HR soit 2 mois de HRZE en quotidien suivi de 7 mois de HR en quotidien soit 9 mois de traitement.",
                },
                {
                  id: "mod-p6",
                  type: "paragraph",
                  content:
                    "Autres (ganglionnaire, uro-genitale, digestive,...): Meme traitement que la tuberculose pulmonaire (2HRZE/4HR): 2 mois de HRZE en quotidien suivi de 4 mois de HR en quotidien soit une duree totale de 6 mois.",
                },
                {
                  id: "mod-p7",
                  type: "paragraph",
                  content:
                    "Mesures generales: Isolement du patient s'il est bacillifere, arret du travail, prise en charge des tares associees, traitement symptomatique, oxygenotherapie (si hypoxemie), support nutritionnel, declaration obligatoire, gratuite des soins, education du patient.",
                },
              ],
            },
          ],
        },
        {
          id: "preventive-treatment",
          title: "B. TRAITEMENT PREVENTIF (Objectif 14)",
          anchor: "preventive-treatment",
          content: [
            {
              id: "prev-heading",
              type: "heading2",
              content: "B. TRAITEMENT PREVENTIF (Objectif 14)",
              anchor: "preventive-treatment",
            },
          ],
          subsections: [
            {
              id: "bcg-vaccination",
              title: "1. Vaccination par le BCG",
              anchor: "bcg-vaccination",
              content: [
                {
                  id: "bcg-heading",
                  type: "heading3",
                  content: "1. Vaccination par le BCG",
                  anchor: "bcg-vaccination",
                },
                {
                  id: "bcg-p1",
                  type: "paragraph",
                  content:
                    "Il est admis que le BCG entraine un certain degre de protection (particulierement chez les enfants en bas age) contre les formes graves de tuberculose telles que la miliaire et la meningite.",
                },
                {
                  id: "bcg-p2",
                  type: "paragraph",
                  content:
                    "Doivent etre vaccines: Tous les nouveau-nes. Tous les enfants ages de 0 a 6 ans qui consultent une structure sanitaire et qui ne presentent aucune preuve de leur vaccination anterieure par le BCG.",
                },
                {
                  id: "bcg-p3",
                  type: "paragraph",
                  content:
                    "L'evolution de la lesion vaccinale est uniforme. Il se forme un nodule qui souvent s'ulcere et suppure. Cette lesion cicatrise normalement en 2 a 8 semaines. Une croute vaccinale se forme et tombe en laissant une cicatrice arrondie largement deprimee et rose puis pigmentee et indelebile.",
                },
                {
                  id: "bcg-p4",
                  type: "paragraph",
                  content:
                    "Contre-indications du BCG: Maladie infectieuse evolutive, Eczema suintant, Deficits immunitaires congenitaux ou acquis, Grossesse, Maladies auto-immunes.",
                },
              ],
            },
            {
              id: "screening",
              title: "2. Depistage de la tuberculose",
              anchor: "screening",
              content: [
                {
                  id: "screen-heading",
                  type: "heading3",
                  content:
                    "2. Depistage de la tuberculose maladie et son traitement",
                  anchor: "screening",
                },
                {
                  id: "screen-p1",
                  type: "paragraph",
                  content:
                    "Depistage et le traitement de l'infection tuberculeuse latente (ITL) puisque ces patients evolueront une fois sur dix vers une tuberculose maladie.",
                },
                {
                  id: "screen-p2",
                  type: "paragraph",
                  content:
                    "Le depistage chez l'enfant, l'adolescent et l'adulte contact d'un patient tuberculeux necessite un examen clinique soigneux a la recherche de symptomes evocateurs de tuberculose, une radiographie du thorax et une intra-dermoreaction a la tuberculine. Le Quantiferon est a eviter chez les enfants ages de moins de 5 ans du fait de sa faible sensibilite.",
                },
              ],
            },
            {
              id: "ltbi-treatment",
              title: "3. Traitement de l'ITL",
              anchor: "ltbi-treatment",
              content: [
                {
                  id: "ltbi-heading",
                  type: "heading3",
                  content: "3. Traitement de l'ITL",
                  anchor: "ltbi-treatment",
                },
                {
                  id: "ltbi-p1",
                  type: "paragraph",
                  content:
                    "Le traitement de l'ITL est systematique, selon les recommandations du programme national de lutte contre la tuberculose (PNLT), chez les:",
                },
                {
                  id: "ltbi-list1",
                  type: "list",
                  items: [
                    {
                      id: "ltbi-1",
                      content:
                        "Nourrissons de meres atteintes de TPC: un nourrisson allaite par une mere atteinte de TPC court un risque eleve d'etre infecte et par la suite, de developper une tuberculose active. Il doit suivre un traitement a l'isoniazide et la rifampicine en quotidien pendant trois mois, puis etre vaccine par le BCG",
                    },
                    {
                      id: "ltbi-2",
                      content:
                        "Enfants ages de moins de 5 ans et les personnes seropositives au VIH: en contact avec une personne ayant une TBC pulmonaire confirmee (apres avoir elimine une TBC maladie)",
                    },
                  ],
                },
                {
                  id: "ltbi-p2",
                  type: "paragraph",
                  content: "Modalites du traitement de l'ITL:",
                },
                {
                  id: "ltbi-list2",
                  type: "list",
                  items: [
                    {
                      id: "ltbi-mod-1",
                      content:
                        "Nourrissons et enfant < 5 ans: Le traitement preventif associe une bitherapie pendant 3 mois (la forme combinee est recommandee: 3HR Kids)",
                    },
                    {
                      id: "ltbi-mod-2",
                      content:
                        "Enfant >= 5 ans: IDR < 10 mm, l'enfant est considere comme non infecte, mais doit etre revu a 3 mois et a un an. IDR >= 10 mm, l'enfant a ete en contact avec des mycobacteries, un traitement preventif est prescrit (3HR)",
                    },
                    {
                      id: "ltbi-mod-3",
                      content:
                        "Adolescents (> 10 ans) et adultes: IDR >= 10 mm et < 15 mm, la personne est consideree comme non infectee. IDR >= 15 mm ou phlyctenulaire, la personne est consideree comme infectee, un traitement preventif est prescrit (3HR)",
                    },
                  ],
                },
                {
                  id: "ltbi-p3",
                  type: "paragraph",
                  content:
                    "Posologies: Isoniazide: 10 mg/Kg/j chez l'enfant, 3-5 mg/kg/j chez l'adulte (sans depasser 300 mg). Rifampicine: 15-20 mg/Kg/j chez l'enfant et 10 mg/Kg/j chez l'adulte (sans depasser 600 mg/j). L'isoniazide seul pendant 6 mois (6H) est utilise en cas de contre-indication a la bitherapie.",
                },
              ],
            },
          ],
        },
      ],
    },
    // ==================== EVOLUTION ====================
    {
      id: "evolution",
      title: "EVOLUTION (Objectif 12)",
      anchor: "evolution",
      content: [
        {
          id: "evol-heading",
          type: "heading1",
          content: "EVOLUTION (Objectif 12)",
          anchor: "evolution",
        },
      ],
      subsections: [
        {
          id: "cure",
          title: "1. Guerison",
          anchor: "cure",
          content: [
            {
              id: "cure-heading",
              type: "heading2",
              content: "1. Guerison",
              anchor: "cure",
            },
            {
              id: "cure-p1",
              type: "paragraph",
              content:
                "Une guerison est obtenue chez 96 % des tuberculeux non resistants. Les criteres de guerison sont les suivants:",
            },
            {
              id: "cure-list",
              type: "list",
              items: [
                {
                  id: "cure-1",
                  content:
                    "En cas de tuberculose pulmonaire a microscopie positive: la guerison est affirmee si le malade a pris regulierement son traitement et si tous les examens bacteriologiques (frottis et/ou cultures) realises a la fin du 5eme et 6eme mois sont negatifs avec une amelioration clinique et radiologique",
                },
                {
                  id: "cure-2",
                  content:
                    "En cas de tuberculose a microscopie negative ou de tuberculose extra-pulmonaire, les criteres de guerison sont differents selon la localisation. L'absence de tout signe d'evolutivite clinique et/ou radiologique et/ou biologique est le critere le plus commun, quelle que soit la localisation",
                },
              ],
            },
          ],
        },
        {
          id: "treatment-failure",
          title: "2. Echec du traitement",
          anchor: "treatment-failure",
          content: [
            {
              id: "fail-heading",
              type: "heading2",
              content: "2. Echec du traitement",
              anchor: "treatment-failure",
            },
            {
              id: "fail-p1",
              type: "paragraph",
              content:
                "C'est la persistance du bacille dans les expectorations apres 5 mois de traitement ou au-dela. Elle est due a:",
            },
            {
              id: "fail-list",
              type: "list",
              items: [
                { id: "fail-1", content: "Un traitement mal prescrit" },
                {
                  id: "fail-2",
                  content: "Une mauvaise observance du traitement",
                },
                { id: "fail-3", content: "Une mauvaise tolerance" },
                {
                  id: "fail-4",
                  content: "Une resistance initiale ou acquise du bacille",
                },
              ],
            },
          ],
        },
        {
          id: "relapse",
          title: "3. Rechute",
          anchor: "relapse",
          content: [
            {
              id: "rel-heading",
              type: "heading2",
              content: "3. Rechute",
              anchor: "relapse",
            },
            {
              id: "rel-p1",
              type: "paragraph",
              content:
                "Se voit dans 1 a 3% des cas. C'est un patient qui a deja recu un traitement antituberculeux, qui a ete declare gueri ou dont le traitement est termine, et chez qui une tuberculose avec bacteriologie positive est diagnostiquee de nouveau, ou presence de signes evolutifs cliniques et radiologiques apres guerison de 6 mois au minimum.",
            },
          ],
        },
      ],
    },
    // ==================== CONCLUSION ====================
    {
      id: "conclusion",
      title: "CONCLUSION",
      anchor: "conclusion",
      content: [
        {
          id: "concl-heading",
          type: "heading1",
          content: "CONCLUSION",
          anchor: "conclusion",
        },
        {
          id: "concl-p1",
          type: "paragraph",
          content:
            "La TPC est une maladie infectieuse contagieuse, endemique, aux aspects cliniques et radiologiques polymorphes. Son diagnostic positif est bacteriologique. Son pronostic est habituellement favorable sous traitement bien conduit. Le traitement est base sur les antituberculeux dont la reussite necessite la compliance au traitement.",
        },
      ],
    },
  ],
};

export default tbcPulmonaireArticle;
