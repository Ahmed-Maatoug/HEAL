package main

func getQuestions41to80() []SeedQuestion {
	questions := make([]SeedQuestion, 0, 40)

	// Question 41
	questions = append(questions, SeedQuestion{
		Text:       "Chez un homme de 71 ans présente un goitre multi nodulaire, on évoque chez lui une crise aiguë thyrotoxique devant :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "La crise aiguë thyrotoxique associe déshydratation, fibrillation auriculaire, agitation et hyperthermie (pas hypothermie). La diarrhée chronique est un signe de thyrotoxicose mais pas spécifique de la crise aiguë.",
		Answers: []SeedAnswer{
			{Text: "Une déshydratation", IsCorrect: true},
			{Text: "Une fibrillation auriculaire", IsCorrect: true},
			{Text: "Une diarrhée chronique", IsCorrect: false},
			{Text: "Une agitation", IsCorrect: true},
			{Text: "Une hypothermie", IsCorrect: false},
		},
	})

	// Question 42
	questions = append(questions, SeedQuestion{
		Text:       "Une insuffisance surrénalienne périphérique peut être en rapport avec:",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "L'ISP peut être due à une destruction >90% des surrénales, une infiltration lymphocytaire (auto-immune), des anomalies de la stéroïdogenèse ou une infiltration métastatique. La corticothérapie cause une ISP par freination de l'axe, pas une destruction.",
		Answers: []SeedAnswer{
			{Text: "Une destruction de plus de 90% de tissu surrénalien", IsCorrect: true},
			{Text: "Une corticothérapie", IsCorrect: false},
			{Text: "Un infiltrat lymphocytaire des surrénales", IsCorrect: true},
			{Text: "Une anomalie des facteurs de transcription impliqués dans la stéroidogenèse", IsCorrect: true},
			{Text: "Une infiltration métastatique des glandes surrénales", IsCorrect: true},
		},
	})

	// Question 43
	questions = append(questions, SeedQuestion{
		Text:       "Le déficit en cortisol en cas d'attente périphérique entraine :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "HARD",
		Points:     1,
		Explanation: "Le déficit en cortisol cause une hypoglycémie (diminution de la néoglucogenèse hépatique), une fatigabilité musculaire, une hypotension (sensibilité aux vasoconstricteurs) et une anémie. L'hyponatrémie est due au déficit en aldostérone.",
		Answers: []SeedAnswer{
			{Text: "Une hypoglycémie par diminution de la production du glycogène hépatique", IsCorrect: true},
			{Text: "Une fatigabilité musculaire par diminution du glycogène musculaire", IsCorrect: true},
			{Text: "Une hypotension par résistance aux amines vasoconstrictrice", IsCorrect: true},
			{Text: "Une anémie par diminution de l'érythropoïèse", IsCorrect: true},
			{Text: "Une hyponatrémie par sécrétion inappropriée d'hormone antidiurétique", IsCorrect: false},
		},
	})

	// Question 44
	questions = append(questions, SeedQuestion{
		Text:       "Une insuffisance surrénalienne transitoire peut être en rapport avec :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "L'ISP transitoire peut survenir après chirurgie d'une maladie de Cushing ou après arrêt d'une corticothérapie prolongée. Le lymphome et l'hémorragie causent une IS définitive. L'adénome sécrétant cause un hypercorticisme.",
		Answers: []SeedAnswer{
			{Text: "Une chirurgie d'une maladie de Cushing", IsCorrect: true},
			{Text: "Un lymphome surrénalien", IsCorrect: false},
			{Text: "Une hémorragie bilatérale des surrénales", IsCorrect: false},
			{Text: "L'arrêt d'une corticothérapie prolongée", IsCorrect: true},
			{Text: "Un adénome surrénalien sécrétant le cortisol", IsCorrect: false},
		},
	})

	// Question 45
	questions = append(questions, SeedQuestion{
		Text:       "Une femme âgée de 28 ans, suivie pour maladie d'Addison, enceinte à 4 SA, pour éviter toute décompensation aigue, il faut :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "HARD",
		Points:     1,
		Explanation: "Chez une femme Addisonienne enceinte, il faut augmenter l'hydrocortisone en cas de vomissements et passer à la voie parentérale lors du travail. Le régime enrichi en sel n'est pas recommandé pendant la grossesse et la supplémentation en KCl n'est pas indiquée.",
		Answers: []SeedAnswer{
			{Text: "Poursuivre un régime enrichi en sel pendant la grossesse", IsCorrect: false},
			{Text: "Augmenter la dose d'hydrocortisone au premier trimestre en cas de vomissements", IsCorrect: true},
			{Text: "Prescrire l'hydrocortisone par voie parentérale lors du travail", IsCorrect: true},
			{Text: "Ajouter une supplémentation en Kcl pendant la grossesse", IsCorrect: false},
			{Text: "Augmenter la dose de fludrocortisone dès le premier trimestre", IsCorrect: false},
		},
	})

	// Question 46
	questions = append(questions, SeedQuestion{
		Text:       "La décompensation d'un patient suivi pour maladie d'Addison sur le mode aigu peut être précipitée par la prescription de :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "La décompensation addisonienne peut être précipitée par les laxatifs (pertes hydro-sodées), les barbituriques (inducteurs enzymatiques) et les diurétiques (pertes sodées). Les AINS et les estroprogestatifs ne sont pas des facteurs précipitants majeurs.",
		Answers: []SeedAnswer{
			{Text: "Laxatifs", IsCorrect: true},
			{Text: "Anti-inflammatoires non stéroïdiens", IsCorrect: false},
			{Text: "Barbiturique", IsCorrect: true},
			{Text: "Diurétiques", IsCorrect: true},
			{Text: "Ostrogroprogestatif", IsCorrect: false},
		},
	})

	// Question 47
	questions = append(questions, SeedQuestion{
		Text:       "À propos du D faible et du D partiel :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "HARD",
		Points:     1,
		Explanation: "Le D faible est une expression quantitative réduite de l'antigène D, le D partiel est une altération qualitative. Les D partiels peuvent produire des anti-D. Les D faibles ne nécessitent pas de transfusion RH- car ils ne s'immunisent pas.",
		Answers: []SeedAnswer{
			{Text: "Le D faible correspond à une expression réduite quantitative de l'antigène D", IsCorrect: true},
			{Text: "Le D partiel correspond à une altération qualitative de l'antigène D", IsCorrect: true},
			{Text: "Les individus D faible doivent être considérés comme Rh négatif pour la transfusion", IsCorrect: false},
			{Text: "Les individus D partiel peuvent produire des allo-anticorps anti-D", IsCorrect: true},
			{Text: "Le D faible nécessite une transfusion par du RH D négatif pour éviter une allo-immunisation", IsCorrect: false},
		},
	})

	// Question 48
	questions = append(questions, SeedQuestion{
		Text:       "Les hémolysines anti-A et anti-B peuvent apparaître :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "Les hémolysines anti-A/B peuvent apparaître après grossesse ou greffe ABO incompatible et sont dirigées contre les antigènes glucidiques A et B. Elles sont des IgG (pas IgM) et n'apparaissent pas spontanément chez le nourrisson.",
		Answers: []SeedAnswer{
			{Text: "Peuvent apparaitre après une grossesse ABO incompatible", IsCorrect: true},
			{Text: "Peuvent apparaitre après greffe d'organe ABO incompatible.", IsCorrect: true},
			{Text: "Apparaissent spontanément chez le nourrisson dès 3–6 mois", IsCorrect: false},
			{Text: "Sont des IgM", IsCorrect: false},
			{Text: "Sont dirigés contre les antigènes glucidiques A et B", IsCorrect: true},
		},
	})

	// Question 49
	questions = append(questions, SeedQuestion{
		Text:       "Quel produit sanguin est considéré comme labile ?",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "EASY",
		Points:     1,
		Explanation: "Les produits sanguins labiles (PSL) comprennent le CGR et le plasma frais congelé. L'albumine, les immunoglobulines et les cristalloïdes sont des médicaments dérivés du sang ou des solutés, pas des PSL.",
		Answers: []SeedAnswer{
			{Text: "Concentré de globules rouges (CGR)", IsCorrect: true},
			{Text: "Albumine", IsCorrect: false},
			{Text: "Soluté cristalloïde", IsCorrect: false},
			{Text: "Immunoglobulines humaines", IsCorrect: false},
			{Text: "Plasma frais congelé", IsCorrect: true},
		},
	})

	// Question 50
	questions = append(questions, SeedQuestion{
		Text:       "Devant une adénopathie, quel élément oriente le plus vers une cause maligne ?",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "EASY",
		Points:     1,
		Explanation: "La consistance ferme ou dure d'une adénopathie oriente vers une cause maligne. La douleur, la petite taille, la mobilité et la régression sous antibiotiques orientent vers une cause bénigne.",
		Answers: []SeedAnswer{
			{Text: "Douleur spontanée", IsCorrect: false},
			{Text: "Consistance ferme ou dure", IsCorrect: true},
			{Text: "Régression après traitement antibiotique", IsCorrect: false},
			{Text: "Taille inférieure à 1 cm", IsCorrect: false},
			{Text: "Mobilité conservée", IsCorrect: false},
		},
	})

	// Question 51
	questions = append(questions, SeedQuestion{
		Text:       "Parmi les causes suivantes, laquelle donne typiquement des adénopathies douloureuses et inflammatoires",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "EASY",
		Points:     1,
		Explanation: "L'adénite staphylococcique aiguë donne typiquement des adénopathies douloureuses et inflammatoires. Les autres causes (toxoplasmose, lymphome, tuberculose, métastases) donnent des adénopathies non inflammatoires.",
		Answers: []SeedAnswer{
			{Text: "Toxoplasmose", IsCorrect: false},
			{Text: "Lymphome hodgkinien", IsCorrect: false},
			{Text: "Tuberculose ganglionnaire", IsCorrect: false},
			{Text: "Adénite staphylococcique aiguë", IsCorrect: true},
			{Text: "Métastase ganglionnaire", IsCorrect: false},
		},
	})

	// Question 52
	questions = append(questions, SeedQuestion{
		Text:       "Quel est le meilleur examen pour confirmer le diagnostic étiologique d'une adénopathie persistante",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "EASY",
		Points:     1,
		Explanation: "La biopsie-exérèse ganglionnaire est le gold standard pour le diagnostic étiologique d'une adénopathie persistante car elle permet l'analyse histologique complète.",
		Answers: []SeedAnswer{
			{Text: "Numération formule sanguine (NFS)", IsCorrect: false},
			{Text: "Échographie ganglionnaire", IsCorrect: false},
			{Text: "Scanner cervico-thoraco-abdominal", IsCorrect: false},
			{Text: "Biopsie-exérèse ganglionnaire", IsCorrect: true},
			{Text: "Bilan infectieux sérologique", IsCorrect: false},
		},
	})

	// Question 53
	questions = append(questions, SeedQuestion{
		Text:       "Quel signe est le plus évocateur d'un lymphome",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "EASY",
		Points:     1,
		Explanation: "Le lymphome se manifeste par des adénopathies fermes, indolores, persistantes, parfois associées aux signes B (fièvre, sueurs, amaigrissement). Les ganglions douloureux ou inflammatoires orientent vers une cause infectieuse.",
		Answers: []SeedAnswer{
			{Text: "Douleur à la palpation", IsCorrect: false},
			{Text: "Régression spontanée en 48h", IsCorrect: false},
			{Text: "Adénopathies fermes, indolores, persistantes, parfois associées à fièvre, sueurs, amaigrissement", IsCorrect: true},
			{Text: "Ganglions fluctuants et inflammatoires", IsCorrect: false},
			{Text: "Érythème cutané en regard", IsCorrect: false},
		},
	})

	// Question 54
	questions = append(questions, SeedQuestion{
		Text:       "L'examen clé pour le diagnostic d'un kyste hydatique de la rate :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "La sérologie hydatique est l'examen clé pour confirmer le diagnostic de kyste hydatique. L'échographie permet de visualiser le kyste mais la sérologie confirme l'étiologie parasitaire.",
		Answers: []SeedAnswer{
			{Text: "Sérologie hydatique", IsCorrect: true},
			{Text: "Bilan hépatique", IsCorrect: false},
			{Text: "Myélogramme", IsCorrect: false},
			{Text: "Echographie abdominale", IsCorrect: false},
			{Text: "Abdomen sans préparation", IsCorrect: false},
		},
	})

	// Question 55
	questions = append(questions, SeedQuestion{
		Text:       "Une splénomégalie peut se voir dans la (les) infection(s) parasitaire(s) suivante(s):",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "Le paludisme est une infection parasitaire classiquement associée à une splénomégalie. La fièvre typhoïde, la brucellose, la tuberculose et la mononucléose sont des infections bactériennes ou virales.",
		Answers: []SeedAnswer{
			{Text: "Le Paludisme", IsCorrect: true},
			{Text: "La fièvre Typhoïde", IsCorrect: false},
			{Text: "La Brucellose", IsCorrect: false},
			{Text: "La Tuberculose", IsCorrect: false},
			{Text: "La Mononucléose infectieuse", IsCorrect: false},
		},
	})

	// Question 56
	questions = append(questions, SeedQuestion{
		Text:       "La splénomégalie au cours d'une septicémie à pyogène est :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "Dans la septicémie à pyogènes, la splénomégalie est modérée et accompagnée d'une fièvre constante. Elle n'est pas très volumineuse, n'est pas constante et peut être douloureuse.",
		Answers: []SeedAnswer{
			{Text: "Très volumineuse", IsCorrect: false},
			{Text: "Modérée", IsCorrect: true},
			{Text: "Vonstante", IsCorrect: false},
			{Text: "Indolore", IsCorrect: false},
			{Text: "Accompagnée d'une fièvre constante", IsCorrect: true},
		},
	})

	// Question 57
	questions = append(questions, SeedQuestion{
		Text:       "Une splénomégalie est habituelle au cours des états pathologiques suivants :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "La splénomégalie est habituelle dans la mononucléose infectieuse et la maladie de Gaucher. Le myélome, l'anémie de Biermer et l'insuffisance médullaire ne s'accompagnent pas typiquement de splénomégalie.",
		Answers: []SeedAnswer{
			{Text: "Myélome multiple", IsCorrect: false},
			{Text: "Mononucléose infectieuse", IsCorrect: true},
			{Text: "Maladie de Gaucher", IsCorrect: true},
			{Text: "Anémie de Biermer", IsCorrect: false},
			{Text: "Insuffisance médullaire", IsCorrect: false},
		},
	})

	// Question 58
	questions = append(questions, SeedQuestion{
		Text:       "Chez un patient comateux ayant une respiration de Cheyne-Stokes. Quelle(s) localisation(s) anatomique(s) et interprétation(s) sont correctes",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "HARD",
		Points:     1,
		Explanation: "La respiration de Cheyne-Stokes traduit une atteinte hémisphérique diffuse ou diencéphalique, se caractérise par des cycles de tachypnée/apnée et peut se voir dans les comas métaboliques. L'atteinte bulbaire donne une respiration ataxique.",
		Answers: []SeedAnswer{
			{Text: "Elle traduit une atteinte diffuse des hémisphères cérébraux ou diencéphalique.", IsCorrect: true},
			{Text: "Elle témoigne d'une atteinte bulbaire basse.", IsCorrect: false},
			{Text: "Elle se caractérise par des cycles de tachypnée et d'apnée.", IsCorrect: true},
			{Text: "Elle a une valeur pronostique sévère d'atteinte irréversible du tronc cérébral.", IsCorrect: false},
			{Text: "Elle peut être observée dans les comas métaboliques.", IsCorrect: true},
		},
	})

	// Question 59
	questions = append(questions, SeedQuestion{
		Text:       "Parmi les situations suivantes, laquelle correspond le mieux à un état de conscience minimal",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "HARD",
		Points:     1,
		Explanation: "L'état de conscience minimal se caractérise par des réponses reproductibles à la commande et une communication élémentaire. L'absence de réponse avec cycles conservés correspond à l'état végétatif.",
		Answers: []SeedAnswer{
			{Text: "Absence totale de réponse, cycles veille-sommeil conservés.", IsCorrect: false},
			{Text: "Ouverture spontanée des yeux, absence de poursuite visuelle.", IsCorrect: false},
			{Text: "Réponses reproductibles à la commande et communication élémentaire (oui/non) par gestes.", IsCorrect: true},
			{Text: "Mouvements oculaires verticaux seuls, conscience intacte.", IsCorrect: false},
			{Text: "État d'éveil apparent sans réponse motrice, atteinte hémisphérique médiane.", IsCorrect: false},
		},
	})

	// Question 60
	questions = append(questions, SeedQuestion{
		Text:       "Un homme de 58 ans est retrouvé inconscient à domicile. À l'examen : Score de Glasgow à 7/15, pupilles myotiques réactives, respiration régulière, pas de déficit focal, antécédents d'insuffisance hépatique chronique, absence de signe de localisation à l'imagerie cérébrale. Quelle(s) étiologie(s) du coma est/sont la(les) plus probable(s) ?",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "HARD",
		Points:     1,
		Explanation: "Les pupilles myotiques et l'absence de signe focal orientent vers un coma métabolique (hépatique vu les antécédents) ou toxique (morphiniques donnent un myosis). Le coma vasculaire aurait des signes focaux.",
		Answers: []SeedAnswer{
			{Text: "Coma métabolique d'origine hépatique", IsCorrect: true},
			{Text: "Coma vasculaire ischémique sus-tentoriel", IsCorrect: false},
			{Text: "Coma toxique (barbiturique ou morphinique)", IsCorrect: true},
			{Text: "Coma infectieux (méningo-encéphalite)", IsCorrect: false},
			{Text: "Coma anoxique", IsCorrect: false},
		},
	})

	// Question 61
	questions = append(questions, SeedQuestion{
		Text:       "Concernant les rythmes choquables au cours de l'arrêt cardiaque laquelle des propositions est exacte",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "Après un choc, il faut reprendre immédiatement le MCE sans vérifier le pouls et l'amiodarone 300mg IV est indiquée après le 3ème choc si le rythme choquable persiste. L'adrénaline s'injecte après le 2ème choc.",
		Answers: []SeedAnswer{
			{Text: "Vérifier le pouls après chaque choc", IsCorrect: false},
			{Text: "Injecter l'adrénaline avant le 1er choc", IsCorrect: false},
			{Text: "Amiodarone 300 mg IV après le 3ᵉ choc si le rythme choquable persiste", IsCorrect: true},
			{Text: "Reprendre le MCE après le CHOC sans vérifier le pouls", IsCorrect: true},
			{Text: "Réévaluer le rythme toutes les 3 à 5 minutes", IsCorrect: false},
		},
	})

	// Question 62
	questions = append(questions, SeedQuestion{
		Text:       "À propos de la Défibrillation manuelle au cours de l'arrêt cardiaque, la / les proposition(s) correcte(s) est /sont :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "Il faut reprendre immédiatement la RCP après le choc et analyser le rythme après 2 minutes. Les électrodes se posent sous la clavicule droite et sur le flanc gauche. Le choc monophasique est à 360J, pas 200J.",
		Answers: []SeedAnswer{
			{Text: "Poser les électrodes épaule gauche/hanche droite", IsCorrect: false},
			{Text: "Interrompre le MCE pendant toute la phase de charge", IsCorrect: false},
			{Text: "Reprendre immédiatement la RCP et analyse du rythme après 2 minutes", IsCorrect: true},
			{Text: "La choc se fait à 200 joules avec défibrillateur monophasique", IsCorrect: false},
			{Text: "Trois chocs successifs sont recommandés si le rythme est une tachycardie ventriculaire", IsCorrect: false},
		},
	})

	// Question 63
	questions = append(questions, SeedQuestion{
		Text:       "Quel est le meilleur moyen d'évaluer l'efficacité de la technique de ventilation chez un nouveau-né en salle de naissance dont la fréquence cardiaque ne s'élève pas",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "L'ampliation thoracique est le meilleur moyen d'évaluer l'efficacité de la ventilation chez le nouveau-né. Si le thorax ne se soulève pas, la technique de ventilation doit être corrigée.",
		Answers: []SeedAnswer{
			{Text: "Le tonus", IsCorrect: false},
			{Text: "La couleur du nouveau-né", IsCorrect: false},
			{Text: "La fréquence cardiaque", IsCorrect: false},
			{Text: "L'ampliation thoracique", IsCorrect: true},
			{Text: "La respiration", IsCorrect: false},
		},
	})

	// Question 64
	questions = append(questions, SeedQuestion{
		Text:       "Dans quelles situations la ventilation à pression positive au masque est-elle contre-indiquée",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "La ventilation au masque est contre-indiquée en cas de hernie diaphragmatique (risque de distension digestive), de pneumothorax et d'omphalocèle. Le méconium et l'atrésie des choanes ne sont pas des contre-indications absolues.",
		Answers: []SeedAnswer{
			{Text: "En cas de suspicion d'hernie diaphragmatique", IsCorrect: true},
			{Text: "En cas de pneumothorax", IsCorrect: true},
			{Text: "En cas d'omphalocèle", IsCorrect: true},
			{Text: "En cas de bébé couvert de méconium", IsCorrect: false},
			{Text: "En cas d'atrésie des choanes", IsCorrect: false},
		},
	})

	// Question 65
	questions = append(questions, SeedQuestion{
		Text:       "L'œdème cérébral :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "L'œdème cérébral peut générer une HTIC, est souvent focalisé en périlésionnel et le brain swelling est une forme généralisée. Au scanner, l'œdème apparaît en hypodensité, pas en hyperdensité. L'œdème cytotoxique est dû à une atteinte cellulaire, pas de la BHE.",
		Answers: []SeedAnswer{
			{Text: "Peut générer une hypertension intracrânienne", IsCorrect: true},
			{Text: "Peut être de type cytotoxique par altération de la barrière hémato encéphalique", IsCorrect: false},
			{Text: "Est souvent focalisé en péri lésionnel.", IsCorrect: true},
			{Text: "Le brainswelling est une forme d'œdème généralisé du cerveau.", IsCorrect: true},
			{Text: "Au scanner, l'œdème cérébral apparait comme une hyperdensité en halo entourant la lésion.", IsCorrect: false},
		},
	})

	// Question 66
	questions = append(questions, SeedQuestion{
		Text:       "Une contusion cérébrale :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "La contusion cérébrale est une lésion corticale superficielle associant lésions cellulaires et vasculaires, peut être absente au scanner initial et est plus fréquente en frontal et temporal. Au scanner, elle apparaît hétérogène (hémorragie + œdème).",
		Answers: []SeedAnswer{
			{Text: "Est une lésion corticale superficielle", IsCorrect: true},
			{Text: "Associe des lésions cellulaires et vasculaires", IsCorrect: true},
			{Text: "Peut être absente sur le scanner initial", IsCorrect: true},
			{Text: "Apparait au scanner comme une zone hyperdense homogène", IsCorrect: false},
			{Text: "Est plus fréquentes dans les zones frontales et pariétales", IsCorrect: true},
		},
	})

	// Question 67
	questions = append(questions, SeedQuestion{
		Text:       "Les agressions cérébrales secondaires d'origine systémique",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "Les ACSOS sont des facteurs systémiques aggravant les lésions cérébrales primitives, doivent être prises en charge dès le préhospitalier et entrent dans le pronostic. L'hypoxie et l'hypotension sont les principales ACSOS.",
		Answers: []SeedAnswer{
			{Text: "Sont des facteurs cliniques et biologiques systémiques qui viennent aggraver les lésions cérébrales primitives", IsCorrect: true},
			{Text: "Peuvent aggraver le pronostic vital et fonctionnel des patients présentant un traumatisme crânien", IsCorrect: true},
			{Text: "Doivent être pris en charge dès le pré-hospitalier", IsCorrect: true},
			{Text: "N'entre pas dans le pronostic d'un traumatisme crânien", IsCorrect: false},
			{Text: "Sont représentés essentiellement par l'hypoxie et l'hypotension", IsCorrect: true},
		},
	})

	// Question 68
	questions = append(questions, SeedQuestion{
		Text:       "La Pression de Perfusion Cérébrale",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "HARD",
		Points:     1,
		Explanation: "La PPC = PAM - PIC, doit être > 70 mmHg (pas <), est maintenue pour une PAM > 90 mmHg et dépend de l'autorégulation cérébrale. L'hypoxie modifie la PPC via la vasodilatation réactionnelle.",
		Answers: []SeedAnswer{
			{Text: "Est la différence entre la pression artérielle moyenne et la pression intra crânienne.", IsCorrect: true},
			{Text: "Doit être < 70 mmHg pour permettre une perfusion cérébrale suffisante selon Rossner.", IsCorrect: false},
			{Text: "Est maintenue suffisante pour une pression artérielle moyenne > 90mmHg.", IsCorrect: true},
			{Text: "Est inchangée dans les situations d'hypoxie.", IsCorrect: false},
			{Text: "Est dépendante de l'autorégulation cérébrale.", IsCorrect: true},
		},
	})

	// Question 69
	questions = append(questions, SeedQuestion{
		Text:       "Parmi les caractéristiques des douleurs neuropathiques on cite:",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "Les douleurs neuropathiques suivent la topographie de la lésion nerveuse, sont décrites comme brûlures ou décharges électriques, résultent d'une atteinte du système nerveux et sont appelées douleurs de désafférentation. Elles ne sont pas dues à l'inflammation tissulaire.",
		Answers: []SeedAnswer{
			{Text: "Leur localisation suit la topographie de la lésion nerveuse.", IsCorrect: true},
			{Text: "Elles sont causées par des processus inflammatoires tissulaires.", IsCorrect: false},
			{Text: "Elles peuvent être décrites comme des sensations de brûlure ou de décharges électriques.", IsCorrect: true},
			{Text: "Elles résultent d'une atteinte du système nerveux périphérique ou central.", IsCorrect: true},
			{Text: "Elles sont également appelées douleurs de désafférentation.", IsCorrect: true},
		},
	})

	// Question 70
	questions = append(questions, SeedQuestion{
		Text:       "L'échelle visuelle analogique (EVA) :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "EASY",
		Points:     1,
		Explanation: "L'EVA est une échelle quantitative unidimensionnelle mesurant l'intensité de la douleur. Sa réévaluation permet de juger l'efficacité du traitement. Elle n'est pas conçue pour déterminer le type de douleur et n'est pas une échelle comportementale.",
		Answers: []SeedAnswer{
			{Text: "Est une échelle quantitative unidimensionnelle pour mesurer l'intensité de la douleur.", IsCorrect: true},
			{Text: "Est conçue pour déterminer le type de douleur.", IsCorrect: true},
			{Text: "Est spécifiquement utilisée pour évaluer les aspects somatiques de la douleur.", IsCorrect: false},
			{Text: "Son réévaluation est utile pour juger de l'efficacité d'un traitement antalgique.", IsCorrect: true},
			{Text: "Est une échelle comportementale", IsCorrect: false},
		},
	})

	// Question 71
	questions = append(questions, SeedQuestion{
		Text:       "Les antalgiques de palier 2 incluent :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "EASY",
		Points:     1,
		Explanation: "Les antalgiques de palier 2 (opioïdes faibles) incluent le tramadol et l'association codéine-paracétamol. La morphine est un palier 3. L'aspirine et le kétoprofène sont des paliers 1 (non opioïdes).",
		Answers: []SeedAnswer{
			{Text: "La morphine.", IsCorrect: false},
			{Text: "L'aspirine.", IsCorrect: false},
			{Text: "Le tramadol.", IsCorrect: true},
			{Text: "Le kétoprofène.", IsCorrect: false},
			{Text: "L'association codéine-paracétamol.", IsCorrect: true},
		},
	})

	// Question 72
	questions = append(questions, SeedQuestion{
		Text:       "Les systèmes tampons plasmatique sont :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "Les systèmes tampons plasmatiques sont le phosphate, les protéines plasmatiques et le bicarbonate/acide carbonique. Le système Hb/Hbate est intraglobulaire. Le carbonate de calcium n'est pas un système tampon sanguin.",
		Answers: []SeedAnswer{
			{Text: "Le système phosphate", IsCorrect: true},
			{Text: "Le système protéines plasmatiques", IsCorrect: true},
			{Text: "Le système hémoglobine/hémoglobinate", IsCorrect: false},
			{Text: "Le système bicarbonate/acide carbonique", IsCorrect: true},
			{Text: "Le système carbonate de calcium", IsCorrect: false},
		},
	})

	// Question 73
	questions = append(questions, SeedQuestion{
		Text:       "Dans une solution, un système tampon (ST) est dit efficace lorsque :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "HARD",
		Points:     1,
		Explanation: "Un système tampon est efficace quand il est à forte concentration, se dissocie facilement et a un pK proche du pH de la solution. Le caractère ouvert ou intracellulaire ne définit pas l'efficacité d'un tampon.",
		Answers: []SeedAnswer{
			{Text: "Il se trouve à une forte concentration", IsCorrect: true},
			{Text: "Il se dissocie facilement", IsCorrect: true},
			{Text: "Son pK est proche du pH de la solution", IsCorrect: true},
			{Text: "Il est ouvert", IsCorrect: false},
			{Text: "Il est intracellulaire", IsCorrect: false},
		},
	})

	// Question 74
	questions = append(questions, SeedQuestion{
		Text:       "Parmi les situations suivantes, quelle est la cause d'acidose métabolique à trou anionique élevé",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "L'acidocétose cause une acidose métabolique à trou anionique élevé (accumulation d'acides). Les diarrhées causent une acidose à TA normal (perte de bicarbonates). L'intoxication au paracétamol n'est pas une cause typique d'acidose.",
		Answers: []SeedAnswer{
			{Text: "Déshydratation", IsCorrect: false},
			{Text: "Diarrhées abondantes", IsCorrect: false},
			{Text: "Intoxication au paracétamol", IsCorrect: false},
			{Text: "Acidocétose", IsCorrect: true},
			{Text: "Vomissements", IsCorrect: false},
		},
	})

	// Question 75
	questions = append(questions, SeedQuestion{
		Text:       "Concernant l'interprétation des gaz du sang suivants, quel est la proposition exacte\npH : 7,30, PaO2 : 60 mmHg, paCO2 : 80 mmHg, bicarbonates : 42 mmol/L, SaO2 : 85 %",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "HARD",
		Points:     1,
		Explanation: "pH bas (7,30) + PaCO2 élevée (80 mmHg) = acidose respiratoire. Les bicarbonates élevés (42 mmol/L) indiquent une compensation métabolique mais le pH reste acide donc la compensation n'est pas parfaite.",
		Answers: []SeedAnswer{
			{Text: "Acidose métabolique", IsCorrect: false},
			{Text: "Alcalose respiratoire", IsCorrect: false},
			{Text: "Acidose respiratoire", IsCorrect: true},
			{Text: "Compensation respiratoire parfaite", IsCorrect: false},
			{Text: "Alcalose métabolique", IsCorrect: false},
		},
	})

	// Question 76
	questions = append(questions, SeedQuestion{
		Text:       "Quelle(s) est(sont) la(les) étiologie(s) de l'alcalose métabolique :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "L'alcalose métabolique est causée par l'intoxication à la réglisse (effet minéralocorticoïde) et le syndrome de Cushing (hypercorticisme). Les diarrhées causent une acidose. L'acétazolamide et le choc causent une acidose.",
		Answers: []SeedAnswer{
			{Text: "Les diarrhées", IsCorrect: false},
			{Text: "Une intoxication a la réglisse", IsCorrect: true},
			{Text: "Un état de choc", IsCorrect: false},
			{Text: "L'acetazolamide", IsCorrect: false},
			{Text: "Le syndrome de Cushing", IsCorrect: true},
		},
	})

	// Question 77
	questions = append(questions, SeedQuestion{
		Text:       "Un patient arrive pour vomissements incoercibles dans votre unité de médecine intensive. Cinq gaz du sang sont retrouvés dans sa chambre. Un seul correspond au malade, Lequel est le plus probable ?",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "HARD",
		Points:     1,
		Explanation: "Les vomissements incoercibles causent une perte d'HCl gastrique entraînant une alcalose métabolique (pH élevé, bicarbonates élevés). Le profil E (pH 7,59, HCO3- 36 mmol/L) correspond à une alcalose métabolique.",
		Answers: []SeedAnswer{
			{Text: "pH 7,46, PaCO2 28 mmHg, HCO3– 20 mmol/l, PaO2 89 mmHg, lactatémie 1,2 mmol/l", IsCorrect: false},
			{Text: "pH 7,27, PaCO2 26 mmHg, HCO3– 12 mmol/l, PaO2 120 mmHg, lactatémie 4 mmol/l", IsCorrect: false},
			{Text: "pH 7,06, PaCO2 35 mmHg, HCO3– 10 mmol/l, PaO2 63 mmHg, lactatémie 4 mmol/l", IsCorrect: false},
			{Text: "pH 7,29, PaCO2 58 mmHg, HCO3– 28 mmol/l, PaO2 73 mmHg, lactatémie 2,3 mmol/l", IsCorrect: false},
			{Text: "pH 7,59, PaCO2 38 mmHg, HCO3– 36 mmol/l, PaO2 90 mmHg, lactatémie 1,2 mmol/l", IsCorrect: true},
		},
	})

	// Question 78
	questions = append(questions, SeedQuestion{
		Text:       "Quels sont les facteurs qui peuvent baisser la SVO2 :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "HARD",
		Points:     1,
		Explanation: "La SvO2 baisse quand l'apport en O2 diminue (hypoxémie, anémie) ou quand la consommation augmente (élévation VO2). L'augmentation du débit cardiaque augmente la SvO2. Une EO2 basse augmente la SvO2.",
		Answers: []SeedAnswer{
			{Text: "L'hypoxémie", IsCorrect: true},
			{Text: "L'élévation de la VO2", IsCorrect: true},
			{Text: "L'augmentation du débit cardiaque", IsCorrect: false},
			{Text: "L'anémie", IsCorrect: true},
			{Text: "Une EO2 basse", IsCorrect: false},
		},
	})

	// Question 79
	questions = append(questions, SeedQuestion{
		Text:       "Concernant le syndrome de fuite capillaire :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "HARD",
		Points:     1,
		Explanation: "Le syndrome de fuite capillaire résulte d'une altération des jonctions serrées endothéliales, se manifeste par un SDRA au niveau pulmonaire et cause une hypovolémie. L'insuffisance rénale est multifactorielle. Il n'y a pas d'hyperoxygénation tissulaire.",
		Answers: []SeedAnswer{
			{Text: "Il est la conséquence d'une modification de la jonction serrée endothéliale", IsCorrect: true},
			{Text: "Il se manifeste au niveau du poumon par un SDRA", IsCorrect: true},
			{Text: "Il explique à lui seul l'insuffisance rénale", IsCorrect: false},
			{Text: "Il est responsable d'une hypovolémie", IsCorrect: true},
			{Text: "Il explique l'hyper oxygénation tissulaire observée dans le choc septique", IsCorrect: false},
		},
	})

	// Question 80
	questions = append(questions, SeedQuestion{
		Text:       "Le profil hémodynamique du choc septique est caractérisé par:",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "HARD",
		Points:     1,
		Explanation: "Le choc septique se caractérise par des résistances vasculaires systémiques basses (vasoplégie) et une extraction d'O2 basse (trouble de l'utilisation). Le débit cardiaque est souvent élevé mais pas toujours. La PAPO est basse.",
		Answers: []SeedAnswer{
			{Text: "Un débit cardiaque toujours élevé", IsCorrect: false},
			{Text: "Des résistances vasculaires systémiques basses", IsCorrect: true},
			{Text: "Une pression capillaire pulmonaire élevée", IsCorrect: false},
			{Text: "Une différence artério veineuse en oxygène élevée", IsCorrect: false},
			{Text: "Une extraction d'oxygène basse", IsCorrect: true},
		},
	})

	return append(questions, getQuestions81to120()...)
}
