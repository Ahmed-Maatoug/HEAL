package main

// GetTunis2026Exam returns the F.M.Tunis 2026 Jour 1 exam data
func GetTunis2026Exam() SeedExam {
	return SeedExam{
		Title:            "Examen National F.M.Tunis Jour 1 2026",
		Description:      "Examen National de Résidanat 2026 - Faculté de Médecine de Tunis - Jour 1",
		ExamType:         "CERTIFICATION_SERIES",
		TimeLimitMinutes: 180,
		MaxScore:         120,
		PassingScore:     72,
		Questions:        getTunis2026Questions(),
	}
}

func getTunis2026Questions() []SeedQuestion {
	questions := make([]SeedQuestion, 0, 120)

	// Question 1
	questions = append(questions, SeedQuestion{
		Text:       "Les indications de la radiographie du thorax chez un nourrisson ayant une bronchiolite aigue sont :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "La radiographie thoracique dans la bronchiolite est indiquée en cas de suspicion d'insuffisance cardiaque, de signes de sévérité ou de persistance des signes au-delà de 7 jours. Un deuxième épisode léger ou l'âge seul ne justifient pas systématiquement cet examen.",
		Answers: []SeedAnswer{
			{Text: "Devant la suspicion d'une insuffisance cardiaque", IsCorrect: true},
			{Text: "Devant un deuxième épisode de bronchiolite légère", IsCorrect: false},
			{Text: "Devant des signes de sévérité", IsCorrect: true},
			{Text: "En cas de persistance des signes plus que 7jours", IsCorrect: true},
			{Text: "Devant l'âge de moins de 6mois", IsCorrect: false},
		},
	})

	// Question 2
	questions = append(questions, SeedQuestion{
		Text:       "Les signes de gravité d'une bronchiolite chez un nourrisson âgé de 1mois comportent :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "Les signes de gravité incluent une SatO2 ≤92%, une prise alimentaire <50% des apports habituels et une déshydratation sévère. Une FR de 37/min est normale et les râles sibilants sont un signe de bronchiolite mais pas de gravité.",
		Answers: []SeedAnswer{
			{Text: "Une SatO2 à l'air ambiant à 90%", IsCorrect: true},
			{Text: "Une Fréquence respiratoire à 37C/mn", IsCorrect: false},
			{Text: "Une prise des tétés < 50% des apports", IsCorrect: true},
			{Text: "Une déshydratation sévère", IsCorrect: true},
			{Text: "Des râles sibilants diffus aux deux champs pulmonaires", IsCorrect: false},
		},
	})

	// Question 3
	questions = append(questions, SeedQuestion{
		Text:       "Les indications d'une hospitalisation d'une bronchiolite aigue du nourrisson sont :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "L'hospitalisation est indiquée pour SatO2 ≤92%, âge <6-8 semaines, FR élevée (>60/min selon l'âge), et présence de comorbidités comme une cardiopathie congénitale. La distension pulmonaire isolée à la radiographie n'est pas un critère.",
		Answers: []SeedAnswer{
			{Text: "La présence de distension pulmonaire à la radiographie", IsCorrect: false},
			{Text: "La saturation d'O2 à 91% à l'AA", IsCorrect: true},
			{Text: "L'âge à 8 semaines", IsCorrect: true},
			{Text: "La fréquence respiratoire à 62C/mn", IsCorrect: true},
			{Text: "La présence d'une cardiopathie congénitale", IsCorrect: true},
		},
	})

	// Question 4
	questions = append(questions, SeedQuestion{
		Text:       "Quels sont les diagnostics possibles chez une fille de 7 ans, présentant une hématurie macroscopique intermittente avec présence de caillots :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "La présence de caillots oriente vers une origine urologique (cystite hémorragique, lithiase, tumeur vésicale) plutôt que glomérulaire. La GNA et le syndrome d'Alport donnent des hématuries sans caillots.",
		Answers: []SeedAnswer{
			{Text: "Une cystite hémorragique", IsCorrect: true},
			{Text: "Une GNA post infectieuse", IsCorrect: false},
			{Text: "Une lithiase rénale", IsCorrect: true},
			{Text: "Une tumeur vésicale", IsCorrect: true},
			{Text: "Un syndrome d'Alport", IsCorrect: false},
		},
	})

	// Question 5
	questions = append(questions, SeedQuestion{
		Text:       "Quels examens complémentaires demandez-vous chez un garçon de 9 ans, présentant un syndrome néphrétique aigu survenant 10 jours après une angine mal traitée :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "Le bilan d'une GNA post-streptococcique comprend le dosage du C3 (typiquement abaissé), l'échographie rénale et la fonction rénale. La PBR n'est pas systématique si évolution typique. Les AAN sont demandés si suspicion de lupus.",
		Answers: []SeedAnswer{
			{Text: "Un dosage de la fraction C3 du complément", IsCorrect: true},
			{Text: "Une échographie rénale", IsCorrect: true},
			{Text: "Une fonction rénale", IsCorrect: true},
			{Text: "Une ponction biopsie rénale", IsCorrect: false},
			{Text: "Une recherche des anticorps antinucléaires", IsCorrect: false},
		},
	})

	// Question 6
	questions = append(questions, SeedQuestion{
		Text:       "Chez l'enfant, la GNA post infectieuse peut se révéler par :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "La GNA post-infectieuse peut se manifester par des convulsions (encéphalopathie hypertensive), une hématurie microscopique, un OAP (surcharge), ou une GNRP. Le syndrome néphrotique pur n'est pas une présentation typique.",
		Answers: []SeedAnswer{
			{Text: "Des convulsions", IsCorrect: true},
			{Text: "Une hématurie miscroscopique isolée", IsCorrect: true},
			{Text: "Un syndrome néphrotique pur", IsCorrect: false},
			{Text: "Un œdème aigu des poumons", IsCorrect: true},
			{Text: "Une GNRP", IsCorrect: true},
		},
	})

	// Question 7
	questions = append(questions, SeedQuestion{
		Text:       "Chez le fœtus :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "HARD",
		Points:     1,
		Explanation: "La T4 maternelle traverse le placenta et contribue au développement fœtal. Les hormones thyroïdiennes fœtales ne sont pas exclusivement maternelles car la thyroïde fœtale devient fonctionnelle vers 10-12 SA.",
		Answers: []SeedAnswer{
			{Text: "Les hormones thyroïdiennes sont exclusivement d'origine maternelle", IsCorrect: false},
			{Text: "L'axe hypothalamo-hypophysaire est mature dès 18 SA de grossesse", IsCorrect: false},
			{Text: "La T4 traverse le placenta", IsCorrect: true},
			{Text: "Les hormones thyroïdiennes ont un taux nul en cas d'athyréose fœtale", IsCorrect: false},
			{Text: "Les hormones thyroïdiennes sont nécessaires pour la croissance du fœtus", IsCorrect: false},
		},
	})

	// Question 8
	questions = append(questions, SeedQuestion{
		Text:       "Le syndrome de Pendred associe :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "Le syndrome de Pendred associe un goitre avec hypothyroïdie et une surdité de perception due à une malformation de l'oreille interne. Il n'y a pas de retard mental sévère ni de diabète insipide.",
		Answers: []SeedAnswer{
			{Text: "Un goitre", IsCorrect: true},
			{Text: "Une surdité de perception", IsCorrect: true},
			{Text: "Des anomalies osseuses de l'oreille interne", IsCorrect: false},
			{Text: "Un retard mental sévère", IsCorrect: false},
			{Text: "Un diabète insipide associé", IsCorrect: false},
		},
	})

	// Question 9
	questions = append(questions, SeedQuestion{
		Text:       "Chez le nouveau-né, les signes suivants doivent évoquer une hypothyroïdie :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "Les signes d'hypothyroïdie néonatale incluent la difficulté à téter, l'ictère prolongé et la constipation. Le RCIU et les convulsions ne sont pas des signes typiques d'hypothyroïdie congénitale.",
		Answers: []SeedAnswer{
			{Text: "Un retard de croissance intra-utérin", IsCorrect: false},
			{Text: "Des convulsions", IsCorrect: false},
			{Text: "Une difficulté à téter", IsCorrect: true},
			{Text: "Un ictère prolongé", IsCorrect: true},
			{Text: "Une constipation", IsCorrect: true},
		},
	})

	// Question 10
	questions = append(questions, SeedQuestion{
		Text:       "Chez le nouveau-né, une méningite est évoquée devant :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "Chez le nouveau-né, les signes de méningite sont souvent non spécifiques : refus de téter, fontanelle bombante, hypotonie. La raideur de nuque est rare à cet âge. La constipation n'est pas un signe évocateur.",
		Answers: []SeedAnswer{
			{Text: "Refus de téter", IsCorrect: true},
			{Text: "Raideur de la nuque", IsCorrect: false},
			{Text: "Fontanelle bombante", IsCorrect: true},
			{Text: "Hypotonie axiale", IsCorrect: true},
			{Text: "Constipation", IsCorrect: false},
		},
	})

	// Question 11
	questions = append(questions, SeedQuestion{
		Text:       "Au cours de la méningite aigue, sont considérés comme critères de gravité :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "Les critères de gravité incluent le purpura extensif (purpura fulminans), le coma profond, l'état de mal convulsif et l'hypotension artérielle. La photophobie est un signe de méningite mais pas de gravité.",
		Answers: []SeedAnswer{
			{Text: "Purpura extensif", IsCorrect: true},
			{Text: "Coma profond", IsCorrect: true},
			{Text: "État de mal convulsif", IsCorrect: true},
			{Text: "Photophobie", IsCorrect: false},
			{Text: "Hypotension artérielle", IsCorrect: true},
		},
	})

	// Question 12
	questions = append(questions, SeedQuestion{
		Text:       "Dans quelles situations la ponction lombaire est-elle indiquée chez l'enfant ?",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "La PL est indiquée en cas de convulsion fébrile avant 6 mois, de signes méningés (photophobie, céphalées) et de somnolence inexpliquée. Une fièvre isolée ou des vomissements sans fièvre ne justifient pas une PL.",
		Answers: []SeedAnswer{
			{Text: "Convulsion fébrile avant 6 mois", IsCorrect: true},
			{Text: "Fièvre isolée sans signes neurologiques", IsCorrect: false},
			{Text: "Photophobie et céphalées", IsCorrect: true},
			{Text: "Somnolence inexpliquée", IsCorrect: true},
			{Text: "Vomissements en jet sans fièvre", IsCorrect: false},
		},
	})

	// Question 13
	questions = append(questions, SeedQuestion{
		Text:       "Au cours de la méningite purulente chez le nouveau-né, les antibiotiques utilisés en première intention sont :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "L'antibiothérapie probabiliste de la méningite néonatale comprend une C3G (céfotaxime préféré à la ceftriaxone chez le nouveau-né) et l'ampicilline (couverture Listeria) avec la gentamicine. La ciprofloxacine n'est pas utilisée.",
		Answers: []SeedAnswer{
			{Text: "Ceftriaxone", IsCorrect: false},
			{Text: "Ampicilline", IsCorrect: true},
			{Text: "Gentamicine", IsCorrect: true},
			{Text: "Ciprofloxacine", IsCorrect: false},
			{Text: "Céfotaxime", IsCorrect: true},
		},
	})

	// Question 14
	questions = append(questions, SeedQuestion{
		Text:       "Une hématurie microscopique détectée à la bandelette peut orienter vers :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "L'hématurie microscopique peut révéler une lithiase, une infection urinaire, une néphropathie glomérulaire ou une tumeur vésicale. La Rifampicine colore les urines en orange mais ne cause pas d'hématurie vraie.",
		Answers: []SeedAnswer{
			{Text: "Une lithiase des voies urinaires", IsCorrect: true},
			{Text: "Une infection urinaire", IsCorrect: true},
			{Text: "Une néphropathie glomérulaire", IsCorrect: true},
			{Text: "Une tumeur de la vessie", IsCorrect: true},
			{Text: "Une prise de Rifampicine", IsCorrect: false},
		},
	})

	// Question 15
	questions = append(questions, SeedQuestion{
		Text:       "Une hématurie d'origine glomérulaire est suspectée devant :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "L'origine glomérulaire est évoquée par la protéinurie significative, l'HTA, les œdèmes et les cylindres hématiques. Les caillots orientent vers une origine urologique, non glomérulaire.",
		Answers: []SeedAnswer{
			{Text: "Une protéinurie >2g/24h", IsCorrect: true},
			{Text: "L'élimination de caillots sanguins", IsCorrect: false},
			{Text: "L'association à une HTA", IsCorrect: true},
			{Text: "La présence d'œdèmes", IsCorrect: true},
			{Text: "La détection de cylindres hématiques", IsCorrect: true},
		},
	})

	// Question 16
	questions = append(questions, SeedQuestion{
		Text:       "Concernant les hématuries, quelle(s) affirmation(s) est (sont) exacte(s) ?",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "L'hématurie glomérulaire se caractérise par des hématies déformées (dysmorphiques) et la présence de caillots oriente vers une étiologie urologique. Les bandelettes détectent toutes les hématuries et les hématuries glomérulaires peuvent être macroscopiques.",
		Answers: []SeedAnswer{
			{Text: "Les bandelettes réactives ne détectent que les hématuries glomérulaires", IsCorrect: false},
			{Text: "Une hématurie glomérulaire est caractérisée par des hématies déformées", IsCorrect: true},
			{Text: "Les hématuries microscopiques ne nécessitent pas d'imagerie", IsCorrect: false},
			{Text: "La présence de caillots oriente vers une étiologie urologique", IsCorrect: true},
			{Text: "Les hématuries glomérulaires sont toujours microscopiques", IsCorrect: false},
		},
	})

	// Question 17
	questions = append(questions, SeedQuestion{
		Text:       "Devant une hématurie avec une hypocomplémentémie, on peut évoquer :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "HARD",
		Points:     1,
		Explanation: "L'hypocomplémentémie avec hématurie oriente vers une GNA post-streptococcique, un lupus ou une GNMP. La maladie de Berger et la néphropathie diabétique ne s'accompagnent pas d'hypocomplémentémie.",
		Answers: []SeedAnswer{
			{Text: "Glomérulonéphrite post-infectieuse (post-streptococcique)", IsCorrect: true},
			{Text: "Maladie de Berger", IsCorrect: false},
			{Text: "Lupus érythémateux disséminé (lupus néphritique)", IsCorrect: true},
			{Text: "Glomérulonéphrite membrano-proliférative (GNMP)", IsCorrect: true},
			{Text: "Néphropathie diabétique", IsCorrect: false},
		},
	})

	// Question 18
	questions = append(questions, SeedQuestion{
		Text:       "Le traitement médical de la maladie lithiasique comporte ?",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "Le traitement comprend l'alcalinisation pour les calculs uriques, une alimentation limitée en sel et protéines, et une diurèse abondante >2L. Il faut augmenter les boissons et limiter les oxalates, pas les augmenter.",
		Answers: []SeedAnswer{
			{Text: "Alcalinisation des urines en cas de calcul d'acide urique", IsCorrect: true},
			{Text: "Limiter les boissons", IsCorrect: false},
			{Text: "Alimentation limitée en sel et en protéines animales", IsCorrect: true},
			{Text: "Alimentation riche en oxalates", IsCorrect: false},
			{Text: "Diurèse abondante, supérieure à 2 L", IsCorrect: true},
		},
	})

	// Question 19
	questions = append(questions, SeedQuestion{
		Text:       "Quels sont les motifs d'hospitalisations en urologie d'une colique néphrétique (CN)",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "L'hospitalisation est indiquée pour les formes compliquées : CN fébrile (risque septique), avec insuffisance rénale, anurique ou sur rein unique. Une CN simple peut être gérée en ambulatoire.",
		Answers: []SeedAnswer{
			{Text: "CN hyperthermique", IsCorrect: true},
			{Text: "CN avec insuffisance rénale", IsCorrect: true},
			{Text: "CN simple", IsCorrect: false},
			{Text: "CN anurique", IsCorrect: true},
			{Text: "CN sur rein unique", IsCorrect: true},
		},
	})

	// Question 20
	questions = append(questions, SeedQuestion{
		Text:       "Quelle(s) affection(s) peut(vent) être à l'origine d'une lithiase urinaire de matrice calcique (CM)",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "HARD",
		Points:     1,
		Explanation: "Les lithiases calciques peuvent être dues à l'acidose tubulaire distale, l'hypervitaminose D et la sarcoïdose (hypercalcémie). L'hypoparathyroïdie cause une hypocalcémie. L'insuffisance rénale n'est pas une cause directe.",
		Answers: []SeedAnswer{
			{Text: "Hypoparathyroïdie primitive", IsCorrect: false},
			{Text: "Acidose tubulaire distale", IsCorrect: true},
			{Text: "Hypervitaminose D", IsCorrect: true},
			{Text: "Insuffisance rénale", IsCorrect: false},
			{Text: "Sarcoïdose", IsCorrect: true},
		},
	})

	// Question 21
	questions = append(questions, SeedQuestion{
		Text:       "La crise de colique néphrétique :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "La CN est due à l'enclavement d'un calcul causant une distension de la capsule rénale, avec douleur lombaire intense irradiant vers le bas. Elle s'accompagne souvent de signes digestifs et a un début brutal, pas progressif.",
		Answers: []SeedAnswer{
			{Text: "Est en rapport avec l'enclavement d'un calcul dans un conduit urinaire (uretère, tige calicielle)", IsCorrect: true},
			{Text: "Traduit la distension brutale de la capsule rénale", IsCorrect: true},
			{Text: "Est caractérisée par une douleur lombaire intense à irradiation basse", IsCorrect: true},
			{Text: "Ne s'accompagne pas de signes digestifs", IsCorrect: false},
			{Text: "un début et une résolution progressifs", IsCorrect: false},
		},
	})

	// Question 22
	questions = append(questions, SeedQuestion{
		Text:       "Les facteurs qui entraînent une diminution du DFG sont :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "HARD",
		Points:     1,
		Explanation: "La vasoconstriction de l'artériole afférente et l'augmentation de la pression oncotique diminuent le DFG. La vasodilatation afférente, la baisse de pression capsulaire et l'ANP augmentent le DFG.",
		Answers: []SeedAnswer{
			{Text: "Une vasoconstriction de l'artériole afférente", IsCorrect: true},
			{Text: "Une augmentation de la pression oncotique plasmatique", IsCorrect: true},
			{Text: "Une vasodilatation de l'artériole afférente", IsCorrect: false},
			{Text: "Une baisse de la pression capsulaire", IsCorrect: false},
			{Text: "Une production accrue d'ANP (peptide natriurétique auriculaire)", IsCorrect: false},
		},
	})

	// Question 23
	questions = append(questions, SeedQuestion{
		Text:       "Les conséquences d'une altération de la barrière glomérulaire sont :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "L'altération de la barrière glomérulaire entraîne une protéinurie et une hématurie. La polydipsie, l'alcalose et la glycosurie ne sont pas des conséquences directes de cette altération.",
		Answers: []SeedAnswer{
			{Text: "Une protéinurie", IsCorrect: true},
			{Text: "Une hématurie", IsCorrect: true},
			{Text: "Une polydipsie", IsCorrect: false},
			{Text: "Une alcalose métabolique", IsCorrect: false},
			{Text: "Une glycosurie", IsCorrect: false},
		},
	})

	// Question 24
	questions = append(questions, SeedQuestion{
		Text:       "L'acidose métabolique observée dans l'IRA est principalement due à :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "HARD",
		Points:     1,
		Explanation: "L'acidose de l'IRA est due à l'accumulation d'acides non volatils (sulfates, phosphates) par défaut d'excrétion rénale. Le DFG est diminué, pas augmenté, et l'acidification urinaire est diminuée.",
		Answers: []SeedAnswer{
			{Text: "Une accumulation d'acides non volatils (sulfates, phosphates)", IsCorrect: true},
			{Text: "Une augmentation du débit de filtration glomérulaire", IsCorrect: false},
			{Text: "Une diminution de la réabsorption du bicarbonate (HCO₃⁻)", IsCorrect: false},
			{Text: "Une production hépatique accrue d'acide lactique", IsCorrect: false},
			{Text: "une augmentation de l'acidification urinaire", IsCorrect: false},
		},
	})

	// Question 25
	questions = append(questions, SeedQuestion{
		Text:       "L'hyperkaliémie observée dans l'IRA est due à :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "HARD",
		Points:     1,
		Explanation: "L'hyperkaliémie de l'IRA résulte de la diminution de la filtration et de la sécrétion tubulaire du K+, et de l'acidose qui fait sortir le K+ des cellules. L'aldostérone est hypoactive et le K+ sort des cellules.",
		Answers: []SeedAnswer{
			{Text: "Une diminution de la filtration glomérulaire du K⁺", IsCorrect: true},
			{Text: "Une diminution de la sécrétion tubulaire du K⁺", IsCorrect: true},
			{Text: "Une hyperactivité de l'aldostérone", IsCorrect: false},
			{Text: "Une entrée accrue de K⁺ dans les cellules", IsCorrect: false},
			{Text: "l'acidose qui donne une entrée des ions H⁺ dans les cellules", IsCorrect: true},
		},
	})

	// Question 26
	questions = append(questions, SeedQuestion{
		Text:       "Les troubles métaboliques associés à l'IRA sont :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "L'IRA s'accompagne d'hyponatrémie de dilution, d'acidose métabolique et d'hyperkaliémie. L'hypernatrémie et l'hypovolémie ne sont pas typiques de l'IRA oligo-anurique.",
		Answers: []SeedAnswer{
			{Text: "Une hyponatrémie de dilution", IsCorrect: true},
			{Text: "Une acidose métabolique", IsCorrect: true},
			{Text: "Une hypernatrémie liée à une polyurie", IsCorrect: false},
			{Text: "Une hypovolémie", IsCorrect: false},
			{Text: "une hyperkaliémie", IsCorrect: true},
		},
	})

	// Question 27
	questions = append(questions, SeedQuestion{
		Text:       "Une correction trop rapide de l'hyponatrémie expose à la complication suivante :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "La correction trop rapide de l'hyponatrémie expose au risque de myélinolyse centropontine (syndrome de démyélinisation osmotique). L'œdème cérébral survient en cas d'hyponatrémie aiguë, pas lors de sa correction.",
		Answers: []SeedAnswer{
			{Text: "Un œdème cérébral", IsCorrect: false},
			{Text: "Une myélinolyse centropontine", IsCorrect: true},
			{Text: "Un œdème aigu du poumon", IsCorrect: false},
			{Text: "Une hémorragie méningée", IsCorrect: false},
			{Text: "Une nécrose tubulaire aiguë", IsCorrect: false},
		},
	})

	// Question 28
	questions = append(questions, SeedQuestion{
		Text:       "Une hyponatrémie peut compliquer les pathologies suivantes :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "L'hyponatrémie se voit dans l'insuffisance cardiaque, le syndrome néphrotique, la cirrhose et le SIADH (dilution). Le diabète insipide cause une hypernatrémie par perte d'eau.",
		Answers: []SeedAnswer{
			{Text: "Une insuffisance cardiaque", IsCorrect: true},
			{Text: "Un syndrome néphrotique", IsCorrect: true},
			{Text: "Une cirrhose hépatique", IsCorrect: true},
			{Text: "Un diabète insipide", IsCorrect: false},
			{Text: "Un syndrome de sécrétion inappropriée d'ADH", IsCorrect: true},
		},
	})

	// Question 29
	questions = append(questions, SeedQuestion{
		Text:       "Parmi les signes cliniques d'une hyperhydratation intra cellulaire sévère, on peut observer les éléments suivants :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "L'hyperhydratation intracellulaire (hyponatrémie) se manifeste par des signes neurologiques : céphalées, vomissements, troubles de conscience et convulsions. La fièvre n'est pas un signe d'hyperhydratation.",
		Answers: []SeedAnswer{
			{Text: "Des céphalées", IsCorrect: true},
			{Text: "Des vomissements", IsCorrect: true},
			{Text: "Des troubles de la conscience", IsCorrect: true},
			{Text: "Des convulsions", IsCorrect: true},
			{Text: "Une Fièvre", IsCorrect: false},
		},
	})

	// Question 30
	questions = append(questions, SeedQuestion{
		Text:       "Une hyperhydratation intracellulaire pure est associée aux signes biologiques suivants :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "HARD",
		Points:     1,
		Explanation: "L'hyperhydratation IC pure se caractérise par une osmolarité plasmatique basse, une osmolarité urinaire >100mosm/kg (urines concentrées) et une natriurèse adaptée. L'hématocrite et les protides sont normaux (pas de déshydratation EC).",
		Answers: []SeedAnswer{
			{Text: "Une osmolarité plasmatique basse", IsCorrect: true},
			{Text: "Une osmolarité urinaire>100mosm/kg", IsCorrect: true},
			{Text: "Une natriurèse ≥30mmol/l", IsCorrect: true},
			{Text: "Une hyperprotidémie", IsCorrect: false},
			{Text: "Une augmentation de l'hématocrite", IsCorrect: false},
		},
	})

	// Question 31
	questions = append(questions, SeedQuestion{
		Text:       "Les transferts cellulaires du potassium sont régulés par:",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "Les transferts de K+ sont régulés par l'insuline (entrée cellulaire), les catécholamines bêta (entrée) et l'état acido-basique. L'aldostérone agit sur l'excrétion rénale, pas sur les transferts cellulaires. L'ADH n'intervient pas.",
		Answers: []SeedAnswer{
			{Text: "L'aldostérone", IsCorrect: false},
			{Text: "L'insuline", IsCorrect: true},
			{Text: "L'ADH", IsCorrect: false},
			{Text: "Les catécholamines", IsCorrect: true},
			{Text: "L'état acido-basique", IsCorrect: true},
		},
	})

	// Question 32
	questions = append(questions, SeedQuestion{
		Text:       "Au cours d'une hypokaliémie il est habituel d'observer :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "L'hypokaliémie entraîne une faiblesse musculaire avec abolition des ROT, un iléus paralytique, des paresthésies et une abolition des réflexes idio-musculaires. L'anurie n'est pas un signe typique.",
		Answers: []SeedAnswer{
			{Text: "Une abolition des ROT", IsCorrect: true},
			{Text: "Une anurie", IsCorrect: false},
			{Text: "Un iléus paralytique", IsCorrect: true},
			{Text: "Des paresthésies", IsCorrect: true},
			{Text: "Une abolition des reflexes idio-musculaires", IsCorrect: true},
		},
	})

	// Question 33
	questions = append(questions, SeedQuestion{
		Text:       "L'hyperkaliémie peut engendrer :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "L'hyperkaliémie stimule l'aldostérone (rétrocontrôle), cause une paralysie flasque et augmente la sécrétion d'adrénaline. Elle n'est pas liée à l'hyperphosphorémie et diminue la sécrétion d'insuline.",
		Answers: []SeedAnswer{
			{Text: "Un hyperaldostéronisme", IsCorrect: true},
			{Text: "Une hyperphosphorémie", IsCorrect: false},
			{Text: "Une diminution de la sécrétion d'insuline", IsCorrect: false},
			{Text: "Une paralysie flasque", IsCorrect: true},
			{Text: "Une augmentation de la sécrétion d'Adrénaline", IsCorrect: true},
		},
	})

	// Question 34
	questions = append(questions, SeedQuestion{
		Text:       "La calcitonine chez l'homme:",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "La calcitonine bloque la résorption osseuse ostéoclastique, ce qui tend à diminuer la calcémie (effet hypocalcémiant). Elle ne provoque pas d'hypercalcémie et n'est pas un traitement des hypocalcémies.",
		Answers: []SeedAnswer{
			{Text: "Provoque une hypercalcémie", IsCorrect: false},
			{Text: "Provoque une hyperphosphorémie", IsCorrect: false},
			{Text: "Agit essentiellement en stimulant la formation osseuse ostéoblastique", IsCorrect: false},
			{Text: "Bloque la résorption osseuse ostéoclastique", IsCorrect: true},
			{Text: "Constitue un traitement efficace des hypocalcémies", IsCorrect: false},
		},
	})

	// Question 35
	questions = append(questions, SeedQuestion{
		Text:       "Parmi les cinq maladies suivantes, laquelle (lesquelles) peu(ven)t être à l'origine d'une hypercalcémie par ostéolyse locale",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "L'hypercalcémie par ostéolyse locale se voit dans le cancer bronchopulmonaire avec métastases osseuses et le myélome multiple. La sarcoïdose cause une hypercalcémie par production de vitamine D. L'ostéomalacie cause une hypocalcémie.",
		Answers: []SeedAnswer{
			{Text: "La sarcoïdose", IsCorrect: false},
			{Text: "Le cancer bronchopulmonaire", IsCorrect: true},
			{Text: "L'intoxication par la vitamine A", IsCorrect: false},
			{Text: "Le myélome multiple", IsCorrect: true},
			{Text: "L'ostéomalacie", IsCorrect: false},
		},
	})

	// Question 36
	questions = append(questions, SeedQuestion{
		Text:       "Vous découvrez chez un de vos patients, porteur d'une lithiase rénale qui récidive depuis trois ans, une calcémie à 2,85 mmol. Quelle est votre première hypothèse diagnostique ?",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "L'association lithiase rénale récidivante et hypercalcémie modérée évoque en premier lieu une hyperparathyroïdie primaire. Les autres causes d'hypercalcémie ne s'accompagnent pas typiquement de lithiase récidivante.",
		Answers: []SeedAnswer{
			{Text: "Myélome", IsCorrect: false},
			{Text: "Cancer secondaire des os", IsCorrect: false},
			{Text: "Hyperparathyroïdie primaire", IsCorrect: true},
			{Text: "Sarcoïdose", IsCorrect: false},
			{Text: "Maladie de Paget", IsCorrect: false},
		},
	})

	// Question 37
	questions = append(questions, SeedQuestion{
		Text:       "Parmi les causes suivantes d'hypercalcémie, quelle est ou quelles sont celle(s) comportant une hyperabsorption digestive du calcium :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "HARD",
		Points:     1,
		Explanation: "L'hyperabsorption digestive du calcium se voit dans l'hyperparathyroïdie primaire (via la vitamine D), l'hypervitaminose D et la sarcoïdose (production de calcitriol). Le cancer métastatique et l'immobilisation n'impliquent pas d'hyperabsorption digestive.",
		Answers: []SeedAnswer{
			{Text: "Hyperparathyroïde primitive", IsCorrect: true},
			{Text: "Cancer osseux métastatique", IsCorrect: false},
			{Text: "Hypervitaminose D", IsCorrect: true},
			{Text: "Immobilisation", IsCorrect: false},
			{Text: "Sarcoïdose", IsCorrect: true},
		},
	})

	// Question 38
	questions = append(questions, SeedQuestion{
		Text:       "Une hyperthyroïdie entraine :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "L'hyperthyroïdie augmente le métabolisme de base, cause une hyperexcitabilité neuropsychique, une hyperfiltration glomérulaire et une ostéolyse. Elle provoque une vasodilatation, pas une vasoconstriction.",
		Answers: []SeedAnswer{
			{Text: "Une augmentation du métabolisme de base", IsCorrect: true},
			{Text: "Une hyperexcitabilité neuro-psychique.", IsCorrect: true},
			{Text: "Une hyper filtration glomérulaire", IsCorrect: true},
			{Text: "Une ostéolyse", IsCorrect: true},
			{Text: "Une vasoconstriction", IsCorrect: false},
		},
	})

	// Question 39
	questions = append(questions, SeedQuestion{
		Text:       "Au cours de la thyrotoxicose, un bilan biologique peut montrer :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "La thyrotoxicose peut montrer une hypercalcémie, un taux bas de triglycérides et une tendance à l'hyperglycémie. On observe une hypocholestérolémie (pas hyper) et pas d'hyponatrémie typique.",
		Answers: []SeedAnswer{
			{Text: "Une hyponatrémie", IsCorrect: false},
			{Text: "Une hypercholestérolémie", IsCorrect: false},
			{Text: "Une hypercalcémie", IsCorrect: true},
			{Text: "Un taux bas des triglycérides", IsCorrect: true},
			{Text: "Une tendance à l'hyperglycémie", IsCorrect: true},
		},
	})

	// Question 40
	questions = append(questions, SeedQuestion{
		Text:       "Un bilan thyroïdien avec TSH basse et FT4 normale peut se voir:",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "HARD",
		Points:     1,
		Explanation: "Une TSH basse avec FT4 normale (hyperthyroïdie subclinique) se voit au 1er trimestre de grossesse (hCG), en cas d'altération de l'état général, sous corticothérapie prolongée, ou en hyperthyroïdie subclinique. L'hypothyroïdie centrale donne TSH basse et FT4 basse.",
		Answers: []SeedAnswer{
			{Text: "Lors du premier trimestre de la grossesse", IsCorrect: true},
			{Text: "En cas d'hypothyroidie centrale", IsCorrect: false},
			{Text: "En cas d'altération de l'état général", IsCorrect: true},
			{Text: "Lors d'une corticothérapie prolongée", IsCorrect: true},
			{Text: "En cas d'hyperthyroïdie subclinique", IsCorrect: true},
		},
	})

	return append(questions, getQuestions41to80()...)
}
