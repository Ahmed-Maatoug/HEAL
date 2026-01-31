package main

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5/pgxpool"
)

func getQuestions81to120() []SeedQuestion {
	questions := make([]SeedQuestion, 0, 40)

	// Question 81
	questions = append(questions, SeedQuestion{
		Text:       "La microcirculation au cours d'un choc septique est caractérisée par :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "HARD",
		Points:     1,
		Explanation: "La microcirculation du choc septique se caractérise par une hétérogénéité de perfusion, une obstruction capillaire par des leucocytes et une élévation de la viscosité. Le nombre de capillaires perfusés diminue et les hématies sont moins déformables.",
		Answers: []SeedAnswer{
			{Text: "Une hétérogénéité de perfusion capillaire", IsCorrect: true},
			{Text: "Une augmentation du nombre de capillaires perfusés", IsCorrect: false},
			{Text: "Une déformabilité exagérée des hématies", IsCorrect: false},
			{Text: "Une obstruction capillaire par des amas de leucocytes", IsCorrect: true},
			{Text: "Une élévation de la viscosité sanguine", IsCorrect: true},
		},
	})

	// Question 82
	questions = append(questions, SeedQuestion{
		Text:       "Quelles sont les caractéristiques d'une courbe de débitmétrie au cours d'une hypertrophie bénigne de la prostate :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "L'HBP se caractérise par une courbe aplatie, un débit maximal <10 mL/s et un temps de miction prolongé >40s. Un débit entre 20-30 mL/s et une courbe en cloche sont normaux.",
		Answers: []SeedAnswer{
			{Text: "Un débit maximal entre 20 et 30 mL/s", IsCorrect: false},
			{Text: "Une courbe aplatie", IsCorrect: true},
			{Text: "Un débit maximal inférieur à 10 mL/s", IsCorrect: true},
			{Text: "Une courbe en cloche", IsCorrect: false},
			{Text: "Un temps de miction > 40 s", IsCorrect: true},
		},
	})

	// Question 83
	questions = append(questions, SeedQuestion{
		Text:       "Pour un patient âgé de 65 ans porteur d'un cancer de la prostate risque intermédiaire (PSA =11 ng/ml, gleason 7 (4+3)), le bilan d'extension à demander est :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "Pour un cancer de prostate de risque intermédiaire, l'IRM pelvienne est l'examen de référence pour le bilan d'extension locorégionale. La scintigraphie osseuse est indiquée pour les risques élevés. Le scanner TAP et le PET ne sont pas systématiques.",
		Answers: []SeedAnswer{
			{Text: "Une échographie abdominale", IsCorrect: false},
			{Text: "Scanner TAP", IsCorrect: false},
			{Text: "IRM pelvienne", IsCorrect: true},
			{Text: "Scintigraphie osseuse", IsCorrect: false},
			{Text: "PET scann", IsCorrect: false},
		},
	})

	// Question 84
	questions = append(questions, SeedQuestion{
		Text:       "Les inhibiteurs de la phosphodiestérase type 5 (IPDE5)",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "Les IPDE5 ont comme médiateur le NO, agissent sur les composantes dynamique et mécanique de l'obstruction, peuvent être utilisés quotidiennement à faible dose et causent des céphalées. Ils ne sont pas contre-indiqués avec les alpha-bloquants (précautions).",
		Answers: []SeedAnswer{
			{Text: "Ont comme médiateur le NO", IsCorrect: true},
			{Text: "Agissent sur la composante dynamique et mécanique de l'obstruction", IsCorrect: true},
			{Text: "Sont utilisés de façon quotidienne et à faible dose", IsCorrect: true},
			{Text: "Sont contre-indiqués en association aux alpha-bloquants", IsCorrect: false},
			{Text: "Entraînent des céphalées", IsCorrect: true},
		},
	})

	// Question 85
	questions = append(questions, SeedQuestion{
		Text:       "La consolidation des fractures de jambe :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "La consolidation est plus longue chez l'adulte, plus longue en cas de fracture bifocale, favorisée par la compression et plus difficile dans les fractures distales. L'ossification du cal se fait vers le 21ème jour, pas le 10ème.",
		Answers: []SeedAnswer{
			{Text: "Est plus rapide chez l'adulte que chez l'enfant", IsCorrect: false},
			{Text: "Est plus longue en cas de fracture bifocale", IsCorrect: true},
			{Text: "Est favorisée par la compression du foyer", IsCorrect: true},
			{Text: "Est plus difficile dans les fractures distales", IsCorrect: true},
			{Text: "L'ossification du cal se fait vers le 10eme jour", IsCorrect: false},
		},
	})

	// Question 86
	questions = append(questions, SeedQuestion{
		Text:       "Le fixateur externe dans les fractures ouvertes de jambe",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "Le fixateur externe maintient par des broches (pas des vis), peut être définitif, permet la compression, est indiqué dans les fractures comminutives et permet l'appui dans certains cas.",
		Answers: []SeedAnswer{
			{Text: "Maintient le foyer de fracture par des vis", IsCorrect: false},
			{Text: "Constitue une immobilisation provisoire et doit être retiré après 45 jours", IsCorrect: false},
			{Text: "Ne permet pas la compression du foyer", IsCorrect: false},
			{Text: "N'est pas indiqué dans les fractures comminutives", IsCorrect: false},
			{Text: "Permet l'appui dans certains cas", IsCorrect: true},
		},
	})

	// Question 87
	questions = append(questions, SeedQuestion{
		Text:       "La fracture ouverte de jambe est classée type 2 de Cauchois quand",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "Le type 2 de Cauchoix correspond à une plaie dont la suture est sous tension ou à des plaies multiples dessinant un lambeau. La taille >2cm est un type 1, la perte de substance est un type 3.",
		Answers: []SeedAnswer{
			{Text: "La plaie mesure plus de 2 cm", IsCorrect: false},
			{Text: "La plaie est suturée sous tension", IsCorrect: true},
			{Text: "Il existe de multiples plaies dessinant un lambeau cutané", IsCorrect: true},
			{Text: "Le périoste est déchiré", IsCorrect: false},
			{Text: "Il existe une perte de substance de moins de 5cm", IsCorrect: false},
		},
	})

	// Question 88
	questions = append(questions, SeedQuestion{
		Text:       "La prise en charge d'une fracture ouverte type 3 de cauchois comprend",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "Le type 3 de Cauchoix (perte de substance cutanée) nécessite une antibiothérapie IV et un parage sous AG. La suture est impossible (perte de substance). La traction prolongée et l'embrochage ne sont pas indiqués en première intention.",
		Answers: []SeedAnswer{
			{Text: "Une antibiothérapie par voie IV", IsCorrect: true},
			{Text: "Un parage sous anesthésie générale", IsCorrect: true},
			{Text: "Une suture de la plaie", IsCorrect: false},
			{Text: "Une traction osseuse prolongée", IsCorrect: false},
			{Text: "Un embrochage du tibia", IsCorrect: false},
		},
	})

	// Question 89
	questions = append(questions, SeedQuestion{
		Text:       "Le traitement d'une arthrite septique de la hanche de l'enfant comprend",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "Le traitement de l'arthrite septique comprend une antibiothérapie, un lavage articulaire et une mise en décharge de l'articulation. La corticothérapie est contre-indiquée. L'immobilisation plâtrée n'est pas indiquée.",
		Answers: []SeedAnswer{
			{Text: "Une antibiothérapie", IsCorrect: true},
			{Text: "Une ponction lavage de l'articulation", IsCorrect: true},
			{Text: "Une corticothérapie", IsCorrect: false},
			{Text: "Une immobilisation de l'articulation par un platre cruro pédieux", IsCorrect: false},
			{Text: "Une mise en décharge de l'articulation", IsCorrect: true},
		},
	})

	// Question 90
	questions = append(questions, SeedQuestion{
		Text:       "Le liquide articulaire est en faveur d'une arthrite septique si",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "L'arthrite septique se caractérise par un liquide abondant, purulent, avec >75% de PNN et des éléments blancs altérés. Un liquide à 2000 éléments est peu évocateur (seuil à 50 000).",
		Answers: []SeedAnswer{
			{Text: "Il est abondant", IsCorrect: true},
			{Text: "Il est d'aspect purulent", IsCorrect: true},
			{Text: "Si le taux de PNN est > 75%", IsCorrect: true},
			{Text: "Il contient 2 000 éléments blancs", IsCorrect: false},
			{Text: "Si les éléments blancs sont altérés", IsCorrect: true},
		},
	})

	// Question 91
	questions = append(questions, SeedQuestion{
		Text:       "Les manifestations extra-génitales des IST peuvent se voir au cours de",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "Les manifestations extra-génitales des IST se voient dans la syphilis (atteinte multi-organes), la gale (lésions cutanées), le VIH et le VHB (atteintes systémiques). La trichomonose reste localisée au tractus génital.",
		Answers: []SeedAnswer{
			{Text: "La syphilis", IsCorrect: true},
			{Text: "La trichomonose", IsCorrect: false},
			{Text: "La gale", IsCorrect: true},
			{Text: "L'infection par le VIH", IsCorrect: true},
			{Text: "L'infection par le VHB", IsCorrect: true},
		},
	})

	// Question 92
	questions = append(questions, SeedQuestion{
		Text:       "Selon l'approche syndromique le traitement de 1ère intention des urétrites repose sur :",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "MEDIUM",
		Points:     1,
		Explanation: "Le traitement syndromique des urétrites associe une couverture anti-gonococcique (ceftriaxone 1g IM) et anti-chlamydia (doxycycline 200mg/j 7j ou azithromycine 2g DU). La ciprofloxacine n'est plus recommandée en première intention.",
		Answers: []SeedAnswer{
			{Text: "Doxycycline 200 mg/j pendant 7 jours", IsCorrect: true},
			{Text: "Gentamicine 240 mg en DU", IsCorrect: false},
			{Text: "Ceftriaxone 1000 mg en IM en dose unique", IsCorrect: true},
			{Text: "Azithromycine 2g par voie orale en dose unique", IsCorrect: true},
			{Text: "Ciprofloxacine 500 mg X 2 /j pendant 7 jours", IsCorrect: false},
		},
	})

	// Question 93
	questions = append(questions, SeedQuestion{
		Text:       "Le traitement de la primo-infection à HSV repose sur",
		Type:       "MULTIPLE_CHOICE",
		Difficulty: "EASY",
		Points:     1,
		Explanation: "Le traitement de la primo-infection herpétique repose sur l'aciclovir ou le valaciclovir (prodrogue de l'aciclovir). Le fluconazole est un antifongique. Le ganciclovir et le foscavir sont utilisés pour le CMV.",
		Answers: []SeedAnswer{
			{Text: "Aciclovir", IsCorrect: true},
			{Text: "Fluconazole", IsCorrect: false},
			{Text: "Ganciclovir", IsCorrect: false},
			{Text: "Foscavir", IsCorrect: false},
			{Text: "Valaciclovir", IsCorrect: true},
		},
	})

	// Cas clinique 1 - Questions 94-97
	clinicalCase1 := `**Cas clinique 1**

Une fille de 7 ans, aux antécédents de deux épisodes de cystite aigue et d'énurésie primaire, est ramenée aux urgences pour fièvre évoluant depuis 48 heures associées à des douleurs lombaires gauches, sans vomissements ni autres signes associés. À l'examen, elle est fébrile à 39°C, eutrophique, elle présente un bon état neurologique, une FR à 22cpm, une Fc à 114bpm, une TA : 9/5cmHg, un TRC à 4 secondes, des extrémités froides et des marbrures. L'auscultation cardiopulmonaire est normale, il existe une douleur à l'ébranlement lombaire gauche, et les articulations sont libres.

La BU montre : L++ N+ H- P-`

	// Question 94
	questions = append(questions, SeedQuestion{
		Text:        "Vous décidez d'hospitaliser le patient, quels sont les critères d'hospitalisation dans ce cas ?",
		Type:        "MULTIPLE_CHOICE",
		Difficulty:  "MEDIUM",
		Points:      1,
		ClinicalCase: clinicalCase1,
		Explanation: "Les critères d'hospitalisation sont la présence de fièvre avec signes de sepsis (TRC allongé, marbrures) et BU positive. L'âge <10 ans, l'antécédent de cystite ou l'énurésie ne sont pas des critères d'hospitalisation en soi.",
		Answers: []SeedAnswer{
			{Text: "L'antécédent de cystite aigue", IsCorrect: false},
			{Text: "L'âge < 10 ans", IsCorrect: false},
			{Text: "Fièvre importante", IsCorrect: false},
			{Text: "Fièvre + Signes de sepsis + BU positive", IsCorrect: true},
			{Text: "La notion d'enurésie", IsCorrect: false},
		},
	})

	// Question 95
	questions = append(questions, SeedQuestion{
		Text:        "Quels examens complémentaires allez-vous demander en urgence ?",
		Type:        "MULTIPLE_CHOICE",
		Difficulty:  "MEDIUM",
		Points:      1,
		ClinicalCase: "**Cas clinique 1 (suite)**",
		Explanation: "En urgence, il faut demander un ECBU (confirmation diagnostique), des hémocultures (sepsis) et un ionogramme/fonction rénale/CRP. L'échographie rénale peut être différée. Le bilan hépatique n'est pas prioritaire.",
		Answers: []SeedAnswer{
			{Text: "ECBU", IsCorrect: true},
			{Text: "Echo rénale", IsCorrect: false},
			{Text: "Hémocultures", IsCorrect: true},
			{Text: "Ionogramme + fonction rénale + CRP", IsCorrect: true},
			{Text: "Bilan hépatique", IsCorrect: false},
		},
	})

	// Question 96
	questions = append(questions, SeedQuestion{
		Text:        "Concernant l'antibiothérapie, quelle sera votre approche ?",
		Type:        "MULTIPLE_CHOICE",
		Difficulty:  "MEDIUM",
		Points:      1,
		ClinicalCase: "**Cas clinique 1 (suite)**",
		Explanation: "Devant une pyélonéphrite avec signes de sepsis, il faut une antibiothérapie probabiliste IV immédiate par C3G (ceftriaxone ou céfotaxime). Les fluoroquinolones sont contre-indiquées chez l'enfant. On n'attend pas la culture.",
		Answers: []SeedAnswer{
			{Text: "Antibiothérapie orale en attente de la culture", IsCorrect: false},
			{Text: "Antibiothérapie probabiliste IV immédiate", IsCorrect: true},
			{Text: "Attendre le résultat de la culture et débuter la voie IV", IsCorrect: false},
			{Text: "Opter pour une CG3", IsCorrect: true},
			{Text: "Opter pour une FQ", IsCorrect: false},
		},
	})

	// Question 97
	questions = append(questions, SeedQuestion{
		Text:        "La reprise de l'interrogatoire trouve une histoire de fuites urinaires diurnes depuis 1 an avec urgences mictionnelles, ainsi qu'une constipation chronique.\n\nQuelles mesures allez-vous proposer à cette patiente afin d'éviter la récidive des infections?",
		Type:        "MULTIPLE_CHOICE",
		Difficulty:  "MEDIUM",
		Points:      1,
		ClinicalCase: "**Cas clinique 1 (suite)**",
		Explanation: "Pour prévenir les récidives, il faut des boissons abondantes, traiter la constipation et corriger le trouble mictionnel. L'antibioprophylaxie n'est pas systématique. Les diurétiques ne sont pas indiqués.",
		Answers: []SeedAnswer{
			{Text: "Des boissons abondantes", IsCorrect: true},
			{Text: "Une antibioprophylaxie pendant 3 mois", IsCorrect: false},
			{Text: "Un traitement laxatif", IsCorrect: true},
			{Text: "Un traitement diurétique", IsCorrect: false},
			{Text: "Corriger le trouble mictionnel sous jacent", IsCorrect: true},
		},
	})

	// Cas clinique 2 - Questions 98-101
	clinicalCase2 := `**Cas clinique 2**

Une fille de 10 ans, sans antécédents particuliers, consulte aux urgences pour une hématurie macroscopique apparue depuis 3 jours, permanente, associée à des céphalées et des douleurs abdominales diffuses. L'examen trouve une enfant apyrétique, eutrophique avec un œdème du visage, une TA : 15/10 cmHg, une fréquence cardiaque à 105 bpm, une fréquence respiratoire à 18 cpm, un abdomen sans anomalies et un score de glasgow à 15/15. L'examen des membres objective des œdèmes de type rénal bilatéraux avec des lésions de pyodermite au niveau de la cheville droite.

L'examen des urines a montré : un aspect bouillon sale avec : L/N : neg HU++++ PU+++

Bilan biologique : urée : 19 mmol/l, créatinine : 120 µmol/l, Na : 131 mmol/l, K : 4.5 mmol/l, protidémie : 45 g/l, albuminémie : 25 g/l, PU de 24h : 200 mg/kg/j`

	// Question 98
	questions = append(questions, SeedQuestion{
		Text:        "Les éléments en faveur de l'origine glomérulaire de l'hématurie dans ce cas sont :",
		Type:        "MULTIPLE_CHOICE",
		Difficulty:  "MEDIUM",
		Points:      1,
		ClinicalCase: clinicalCase2,
		Explanation: "L'origine glomérulaire est évoquée par la protéinurie associée, l'aspect bouillon sale (pas de caillots), le caractère permanent et le syndrome néphritique aigu (HTA, œdèmes, hématurie, protéinurie). Les douleurs abdominales ne sont pas spécifiques.",
		Answers: []SeedAnswer{
			{Text: "La présence d'une protéinurie", IsCorrect: true},
			{Text: "L'aspect bouillon sale", IsCorrect: true},
			{Text: "Le caractère permanent", IsCorrect: true},
			{Text: "Les douleurs abdominales", IsCorrect: false},
			{Text: "Le syndrome néphritique aigu", IsCorrect: true},
		},
	})

	// Question 99
	questions = append(questions, SeedQuestion{
		Text:        "En se basant sur les données cliniques et biologiques, les diagnostics possibles sont :",
		Type:        "MULTIPLE_CHOICE",
		Difficulty:  "MEDIUM",
		Points:      1,
		ClinicalCase: "**Cas clinique 2 (suite)**",
		Explanation: "Le tableau de syndrome néphritique aigu après pyodermite oriente vers une GNA post-infectieuse. Une néphropathie lupique est possible. L'infection urinaire et le syndrome néphrotique pur ne correspondent pas au tableau. La néphropathie à IgA donne un syndrome néphritique récidivant.",
		Answers: []SeedAnswer{
			{Text: "Une GNA post infectieuse", IsCorrect: true},
			{Text: "Une Infection urinaire", IsCorrect: false},
			{Text: "Une néphropathie luique", IsCorrect: true},
			{Text: "Une néphropathie à IgA", IsCorrect: false},
			{Text: "Un syndrome néphrotique pur", IsCorrect: false},
		},
	})

	// Question 100
	questions = append(questions, SeedQuestion{
		Text:        "Afin d'étayer votre diagnostic étiologique vous allez compléter par :",
		Type:        "MULTIPLE_CHOICE",
		Difficulty:  "MEDIUM",
		Points:      1,
		ClinicalCase: "**Cas clinique 2 (suite)**",
		Explanation: "Pour confirmer une GNA post-streptococcique, il faut une échographie rénale (morphologie), un dosage des ASLO (infection streptococcique) et du C3/CH50 (hypocomplémentémie typique). Le dosage des IgA et l'ECBU ne sont pas prioritaires ici.",
		Answers: []SeedAnswer{
			{Text: "Une échographie rénale", IsCorrect: true},
			{Text: "Un dosage des IgA", IsCorrect: false},
			{Text: "Un dosage des ASLO", IsCorrect: true},
			{Text: "Un dosage de C3 et CH50", IsCorrect: true},
			{Text: "Un ECBU", IsCorrect: false},
		},
	})

	// Question 101
	questions = append(questions, SeedQuestion{
		Text:        "Au bout de 48 h, une biopsie rénale a été réalisée devant une anurie persistante, et a montré un aspect de prolifération endo-capillaire exsudative globale et diffuse avec à l'immunofluorescence, un dépôt endo et extra-membraneux de C3, avec prolifération extra-capillaire.\n\nQuel serait votre diagnostic ?",
		Type:        "MULTIPLE_CHOICE",
		Difficulty:  "HARD",
		Points:      1,
		ClinicalCase: "**Cas clinique 2 (suite)**",
		Explanation: "L'aspect histologique de prolifération endo-capillaire avec dépôts de C3 évoque une GNA. La prolifération extra-capillaire indique une évolution vers une GNRP (forme grave). Les autres diagnostics ne correspondent pas à cet aspect histologique.",
		Answers: []SeedAnswer{
			{Text: "Une glomérulonéphrite membrano-proliférative", IsCorrect: false},
			{Text: "Une glomérulonéphrite extra membraneuse", IsCorrect: false},
			{Text: "Une GNA post infectieuse compliquée de glomérulonéphrite rapidement progressive", IsCorrect: true},
			{Text: "Une néphropthie à IgA", IsCorrect: false},
			{Text: "Une microangiopathie thrombotique", IsCorrect: false},
		},
	})

	// Cas clinique 3 - Questions 102-106
	clinicalCase3 := `**Cas clinique 3**

Un homme de 35 ans présente, 7 jours après une angine, des urines rares et anormalement colorées. À l'examen, on note une prise de poids de 3 kg et une tension artérielle à 155/95 mm Hg et à la bandelette urinaire : protéinurie+++ hématurie+++.`

	// Question 102
	questions = append(questions, SeedQuestion{
		Text:        "Le diagnostic le plus probable est :",
		Type:        "MULTIPLE_CHOICE",
		Difficulty:  "MEDIUM",
		Points:      1,
		ClinicalCase: clinicalCase3,
		Explanation: "Le syndrome néphritique aigu survenant 7 jours (délai classique de 10-21 jours) après une angine évoque fortement une GNA post-streptococcique. La néphropathie à IgA survient pendant l'infection.",
		Answers: []SeedAnswer{
			{Text: "Néphropathie à IgA", IsCorrect: false},
			{Text: "Néphropathie lupique", IsCorrect: false},
			{Text: "Glomérulonéphrite aigue post-infectieuse", IsCorrect: true},
			{Text: "Glomérulonéphrite membranoproliférative", IsCorrect: false},
			{Text: "Amylose rénale", IsCorrect: false},
		},
	})

	// Question 103
	questions = append(questions, SeedQuestion{
		Text:        "Le tableau clinique de cette maladie est celui d'un(e) :",
		Type:        "MULTIPLE_CHOICE",
		Difficulty:  "EASY",
		Points:      1,
		ClinicalCase: "**Cas clinique 3 (suite)**",
		Explanation: "Le tableau associe HTA, œdèmes (prise de poids), oligurie, protéinurie et hématurie : c'est la définition du syndrome néphritique aigu.",
		Answers: []SeedAnswer{
			{Text: "Glomérulonéphrite rapidement progressive", IsCorrect: false},
			{Text: "Syndrome néphritique aigu", IsCorrect: true},
			{Text: "Néphrite interstitielle aigue", IsCorrect: false},
			{Text: "Néphropathie vasculaire aigue", IsCorrect: false},
			{Text: "Glomérulonéphrite chronique", IsCorrect: false},
		},
	})

	// Question 104
	questions = append(questions, SeedQuestion{
		Text:        "Quels examens demanderiez-vous ?",
		Type:        "MULTIPLE_CHOICE",
		Difficulty:  "MEDIUM",
		Points:      1,
		ClinicalCase: "**Cas clinique 3 (suite)**",
		Explanation: "Le bilan d'une GNA comprend la fonction rénale, le dosage du complément (C3 bas typiquement), l'ECBU (éliminer une infection urinaire) et les ASLO. Le prélèvement de gorge n'est plus indiqué si l'angine est résolue.",
		Answers: []SeedAnswer{
			{Text: "Fonction rénale", IsCorrect: true},
			{Text: "Prélèvement de gorge", IsCorrect: false},
			{Text: "Dosage du complément sérique", IsCorrect: true},
			{Text: "ECBU", IsCorrect: true},
			{Text: "ASLO", IsCorrect: true},
		},
	})

	// Question 105
	questions = append(questions, SeedQuestion{
		Text:        "Quel est l'examen qui permet de confirmer votre diagnostic ?",
		Type:        "MULTIPLE_CHOICE",
		Difficulty:  "MEDIUM",
		Points:      1,
		ClinicalCase: "**Cas clinique 3 (suite)**",
		Explanation: "La ponction biopsie rénale permet de confirmer le diagnostic histologique de GNA. Cependant, elle n'est pas systématique si l'évolution est typique. La biopsie cutanée peut montrer les lésions de pyodermite.",
		Answers: []SeedAnswer{
			{Text: "Electrophorèse des protides", IsCorrect: false},
			{Text: "Radiographie de thorax", IsCorrect: false},
			{Text: "Ponction biopsie rénale", IsCorrect: true},
			{Text: "Biopsie cutanée", IsCorrect: true},
			{Text: "Dosage du complément", IsCorrect: false},
		},
	})

	// Question 106
	questions = append(questions, SeedQuestion{
		Text:        "Quel est l'aspect histologique de cette maladie ?",
		Type:        "MULTIPLE_CHOICE",
		Difficulty:  "HARD",
		Points:      1,
		ClinicalCase: "**Cas clinique 3 (suite)**",
		Explanation: "L'aspect histologique de la GNA comprend une prolifération endo-capillaire et des synéchies floculo-capsulaires (croissants). La prolifération mésangiale segmentaire est typique de la néphropathie à IgA.",
		Answers: []SeedAnswer{
			{Text: "Prolifération endo-capillaire", IsCorrect: true},
			{Text: "Néphropathie vasulaire", IsCorrect: false},
			{Text: "Synéchies floculo-capsulaires", IsCorrect: true},
			{Text: "Prolifération mésangiale segmentaire et focale", IsCorrect: false},
			{Text: "Epaississement des membranes basales des capillaires glomérulaires", IsCorrect: false},
		},
	})

	// Cas clinique 4 - Questions 107-110
	clinicalCase4 := `**Cas clinique 4**

Une patiente âgée de 80 ans, diabétique au stade de complications dégénératives avec vessie neurologique, consulte pour brûlures mictionnelles et pollakiurie évoluant depuis 10 jours sans fièvre ni douleur lombaire. Examen physique : normal.`

	// Question 107
	questions = append(questions, SeedQuestion{
		Text:        "Quel est le premier diagnostic à évoquer chez cette patiente :",
		Type:        "MULTIPLE_CHOICE",
		Difficulty:  "MEDIUM",
		Points:      1,
		ClinicalCase: clinicalCase4,
		Explanation: "Chez cette patiente âgée diabétique avec vessie neurologique, les signes fonctionnels urinaires bas sans fièvre évoquent une cystite à risque de complication (facteurs de risque : âge, diabète, vessie neurologique).",
		Answers: []SeedAnswer{
			{Text: "cystite à risque de complication", IsCorrect: true},
			{Text: "cystite simple", IsCorrect: false},
			{Text: "lithiase urinaire", IsCorrect: false},
			{Text: "pyélonéphrite aigue simple", IsCorrect: false},
			{Text: "vulvo-vaginite", IsCorrect: false},
		},
	})

	// Question 108
	questions = append(questions, SeedQuestion{
		Text:        "Quel est l'examen à réaliser en 1ère intention :",
		Type:        "MULTIPLE_CHOICE",
		Difficulty:  "EASY",
		Points:      1,
		ClinicalCase: "**Cas clinique 4 (suite)**",
		Explanation: "Dans une cystite à risque de complication, l'ECBU est l'examen de première intention pour identifier le germe et son antibiogramme. La bandelette seule est insuffisante.",
		Answers: []SeedAnswer{
			{Text: "AUSP", IsCorrect: false},
			{Text: "ECBU", IsCorrect: true},
			{Text: "bandelette urinaire", IsCorrect: false},
			{Text: "échographie de l'appareil urinaire", IsCorrect: false},
			{Text: "échographie pelvienne", IsCorrect: false},
		},
	})

	// Question 109
	questions = append(questions, SeedQuestion{
		Text:        "Quelle antibiothérapie de 1ère intention prescrivez-vous ?",
		Type:        "MULTIPLE_CHOICE",
		Difficulty:  "MEDIUM",
		Points:      1,
		ClinicalCase: "**Cas clinique 4 (suite)**",
		Explanation: "Dans la cystite à risque de complication, en attendant l'antibiogramme, la fosfomycine peut être utilisée en probabiliste si le traitement ne peut pas attendre. Le cotrimoxazole et les fluoroquinolones nécessitent l'antibiogramme.",
		Answers: []SeedAnswer{
			{Text: "amoxicilline - acide clavulanique", IsCorrect: false},
			{Text: "céfixime", IsCorrect: false},
			{Text: "ciprofloxacine", IsCorrect: false},
			{Text: "cotrimoxazole", IsCorrect: false},
			{Text: "fosfomycine", IsCorrect: true},
		},
	})

	// Question 110
	questions = append(questions, SeedQuestion{
		Text:        "Quelle est la durée du traitement prescrit :",
		Type:        "MULTIPLE_CHOICE",
		Difficulty:  "MEDIUM",
		Points:      1,
		ClinicalCase: "**Cas clinique 4 (suite)**",
		Explanation: "Dans la cystite à risque de complication, la durée du traitement est de 5 à 7 jours selon l'antibiotique. La fosfomycine nécessite généralement 3-5 jours en cas de cystite compliquée.",
		Answers: []SeedAnswer{
			{Text: "1 jour", IsCorrect: false},
			{Text: "3 jours", IsCorrect: false},
			{Text: "5 jours", IsCorrect: true},
			{Text: "7 jours", IsCorrect: false},
			{Text: "10 jours", IsCorrect: false},
		},
	})

	// Cas clinique 5 - Questions 111-113
	clinicalCase5 := `**Cas clinique 5**

Une patiente âgée de 26 ans, mariée depuis 4 mois, G0P0, consulte pour une perte de poids importante. Elle rapporte également une irritabilité et une nervosité ainsi que des palpitations et des tremblements des mains. Cette symptomatologie est apparue après le décès de sa mère selon ses dires. Elle n'a pas d'antécédents personnels particuliers. Sa sœur est diabétique de type 1.

À l'examen clinique, elle présente une exophtalmie bilatérale et un goitre homogène et diffus avec un thrill à la palpation. FC à 120 bpm, PA=130/65mmHg. Ses mains sont moites.

À la biologie : Glycémie : 6 mmol/l ; NFS : Hb : 12,3 g/100ml, GB : 6000/mm3, TSH=0,001 mUI/ml ; FT4= 70 pmol/mL. βHCG négative`

	// Question 111
	questions = append(questions, SeedQuestion{
		Text:        "Vous évoquez la maladie de Basedow. Pour confirmer ce diagnostic :",
		Type:        "MULTIPLE_CHOICE",
		Difficulty:  "MEDIUM",
		Points:      1,
		ClinicalCase: clinicalCase5,
		Explanation: "Le diagnostic de Basedow peut être confirmé par le dosage des anticorps anti-récepteurs de la TSH (TRAK). Cependant, en présence d'une exophtalmie, le tableau clinique et biologique suffit souvent au diagnostic.",
		Answers: []SeedAnswer{
			{Text: "Vous complétez par le dosage des anticorps anti-récepteurs à la TSH", IsCorrect: true},
			{Text: "Vous demandez une échographie cervicale", IsCorrect: false},
			{Text: "Vous demandez une scintigraphie thyroïdienne", IsCorrect: false},
			{Text: "Vous vous contentez de l'examen clinique et du bilan thyroïdien", IsCorrect: true},
			{Text: "Vous demandez le dosage des anticorps anti-thyroperoxydase", IsCorrect: false},
		},
	})

	// Question 112
	questions = append(questions, SeedQuestion{
		Text:        "La thyrotoxicose chez cette patiente est évoquée devant :",
		Type:        "MULTIPLE_CHOICE",
		Difficulty:  "EASY",
		Points:      1,
		ClinicalCase: "**Cas clinique 5 (suite)**",
		Explanation: "Les signes de thyrotoxicose sont l'amaigrissement, l'irritabilité, la tachycardie et les tremblements. L'exophtalmie et le goitre sont des signes de Basedow mais ne sont pas des signes de thyrotoxicose en soi.",
		Answers: []SeedAnswer{
			{Text: "L'amaigrissement", IsCorrect: true},
			{Text: "L'irritabilité", IsCorrect: true},
			{Text: "L'exophtalmie", IsCorrect: false},
			{Text: "La tachycardie", IsCorrect: true},
			{Text: "Le goitre", IsCorrect: false},
		},
	})

	// Question 113
	questions = append(questions, SeedQuestion{
		Text:        "L'ordonnance délivrée à la patiente doit comporter :",
		Type:        "MULTIPLE_CHOICE",
		Difficulty:  "MEDIUM",
		Points:      1,
		ClinicalCase: "**Cas clinique 5 (suite)**",
		Explanation: "Le traitement du Basedow comprend un bêtabloquant (propranolol pour les symptômes), un antithyroïdien de synthèse (méthimazole), des sédatifs si besoin et une contraception efficace (tératogénicité des ATS). Les corticoïdes ne sont pas systématiques.",
		Answers: []SeedAnswer{
			{Text: "Du propranolol", IsCorrect: true},
			{Text: "Des corticoïdes", IsCorrect: false},
			{Text: "Du méthimazole", IsCorrect: true},
			{Text: "Des sédatifs", IsCorrect: true},
			{Text: "Une contraception hormonale", IsCorrect: true},
		},
	})

	// Cas clinique 6 - Questions 114-117
	clinicalCase6 := `**Cas clinique 6**

Patiente âgée de 28 ans, infirmière avec horaires variables, diabétique de type 1 depuis l'âge de 9 ans, est suivie pour son diabète. Elle est actuellement traitée par insuline humaine semi lente 24 UI le matin et 12 UI le soir et insuline humaine rapide 8-10 UI avant chaque repas. Son HbA1c est à 8,2%, sa clairance est à 59 mL/min. Elle présente des fourmillements lors de son activité professionnelle.

Les glycémies sont très variables, avec hyperglycémies post-prandiales fréquentes et hypoglycémies nocturnes 2 à 3 fois par semaine.

À la consultation, elle exprime une fatigue importante liée à la gestion quotidienne de son diabète et aux hypoglycémies nocturnes.

Vous proposez d'améliorer son protocole insulinique.`

	// Question 114
	questions = append(questions, SeedQuestion{
		Text:        "Les arguments justifiant le changement de protocole chez cette patiente sont :",
		Type:        "MULTIPLE_CHOICE",
		Difficulty:  "MEDIUM",
		Points:      1,
		ClinicalCase: clinicalCase6,
		Explanation: "Le changement de protocole est justifié par l'ancienneté du diabète (19 ans), les horaires de travail variables et les hypoglycémies répétées. L'insuline humaine n'est pas inefficace, elle est moins adaptée. L'âge jeune n'est pas un argument.",
		Answers: []SeedAnswer{
			{Text: "L'ancienneté du diabète", IsCorrect: true},
			{Text: "Le travail", IsCorrect: true},
			{Text: "L'inefficacité de l'insuline humaine", IsCorrect: false},
			{Text: "Les hypoglycémies répétées", IsCorrect: true},
			{Text: "L'âge jeune", IsCorrect: false},
		},
	})

	// Question 115
	questions = append(questions, SeedQuestion{
		Text:        "Quel objectif d'HbA1c prioriser chez cette patiente :",
		Type:        "MULTIPLE_CHOICE",
		Difficulty:  "MEDIUM",
		Points:      1,
		ClinicalCase: "**Cas clinique 6 (suite)**",
		Explanation: "Chez cette patiente avec néphropathie débutante (clairance 59 mL/min), hypoglycémies fréquentes et mauvaise qualité de vie, l'objectif d'HbA1c doit être moins strict (<7,5%) pour éviter les hypoglycémies tout en protégeant le rein.",
		Answers: []SeedAnswer{
			{Text: "<5,5%", IsCorrect: false},
			{Text: "< 6%", IsCorrect: false},
			{Text: "<6,5%", IsCorrect: false},
			{Text: "<7,0%", IsCorrect: false},
			{Text: "<7,5%", IsCorrect: true},
		},
	})

	// Question 116
	questions = append(questions, SeedQuestion{
		Text:        "Pour un moindre risque hypoglycémique chez cette patiente, vous proposez :",
		Type:        "MULTIPLE_CHOICE",
		Difficulty:  "MEDIUM",
		Points:      1,
		ClinicalCase: "**Cas clinique 6 (suite)**",
		Explanation: "Pour réduire le risque hypoglycémique, les analogues lents de l'insuline (Détemir, Glargine, Degludec) sont préférés à l'insuline NPH. L'insuline Mixtard (mélange) et la NPH ont un profil moins stable.",
		Answers: []SeedAnswer{
			{Text: "Insuline Détemir", IsCorrect: true},
			{Text: "Insuline Glargine", IsCorrect: true},
			{Text: "Insuline Mixtard", IsCorrect: false},
			{Text: "Insuline NPH", IsCorrect: false},
			{Text: "Insuline Degludec", IsCorrect: true},
		},
	})

	// Question 117
	questions = append(questions, SeedQuestion{
		Text:        "Vous décidez de lui prescrire une pompe à insuline. Les avantages de ce protocole sont :",
		Type:        "MULTIPLE_CHOICE",
		Difficulty:  "MEDIUM",
		Points:      1,
		ClinicalCase: "**Cas clinique 6 (suite)**",
		Explanation: "La pompe à insuline permet un meilleur équilibre glycémique, une réduction des hypoglycémies et une diminution des injections multiples. Elle nécessite plus d'autosurveillance et a un coût plus élevé.",
		Answers: []SeedAnswer{
			{Text: "Moins d'autosurveillance", IsCorrect: false},
			{Text: "Meilleur équilibre glycémique", IsCorrect: true},
			{Text: "Réduction des hypoglycémies", IsCorrect: true},
			{Text: "Diminution des injections", IsCorrect: true},
			{Text: "Coût réduit", IsCorrect: false},
		},
	})

	// Cas clinique 7 - Questions 118-120
	clinicalCase7 := `**Cas clinique 7**

Melle L.T., âgée de 25 ans aux antécédents d'hypothyroïdie d'origine auto-immune bien suivie sous traitement, vous consulte pour un syndrome anémique fonctionnel d'aggravation progressive.

À l'examen clinique vous notez un subictère conjonctival, une glossite dépaillée, un signe de Romberg et un vitiligo.

NFS : GR 1 400/mm3 ; Hb = 6,4 g/dl ; VGM = 125 µ3 ; CMH = 31,9 ; réticulocytes = 1%
GB = 4 400/mm3 (Polynucléaires neutrophiles = 1800/mm3 ; lymphocytes = 1 500/mm3 ; monocytes = 400/mm3) Plaquettes = 156 000/mm3`

	// Question 118
	questions = append(questions, SeedQuestion{
		Text:        "La NFS comporte une plusieurs des anomalies suivantes :",
		Type:        "MULTIPLE_CHOICE",
		Difficulty:  "MEDIUM",
		Points:      1,
		ClinicalCase: clinicalCase7,
		Explanation: "La NFS montre une anémie macrocytaire (VGM 125) arégénérative (réticulocytes 1%) et une neutropénie (PNN 1800 <2000). Les plaquettes sont normales (156 000). Il n'y a pas de pancytopénie (plaquettes normales).",
		Answers: []SeedAnswer{
			{Text: "Anémie macrocytaire arégénérative", IsCorrect: true},
			{Text: "Thrombopénie", IsCorrect: false},
			{Text: "Leucopénie", IsCorrect: false},
			{Text: "Neutropénie", IsCorrect: true},
			{Text: "Pancytopénie", IsCorrect: false},
		},
	})

	// Question 119
	questions = append(questions, SeedQuestion{
		Text:        "Quels sont les examens à pratiquer pour orienter le diagnostic :",
		Type:        "MULTIPLE_CHOICE",
		Difficulty:  "MEDIUM",
		Points:      1,
		ClinicalCase: "**Cas clinique 7 (suite)**",
		Explanation: "Le bilan d'une anémie macrocytaire comprend le dosage vitaminique (B12, B9) et le myélogramme (recherche de mégaloblastose). La BOM, l'étude moléculaire et l'immunophénotypage ne sont pas indiqués en première intention.",
		Answers: []SeedAnswer{
			{Text: "Dosage vitaminique (Vit B12 et Vit B9)", IsCorrect: true},
			{Text: "Myélogramme", IsCorrect: true},
			{Text: "Biopsie ostmédullaire", IsCorrect: false},
			{Text: "Etude moléculaire", IsCorrect: false},
			{Text: "Immunophénotypage sur moelle", IsCorrect: false},
		},
	})

	// Question 120
	questions = append(questions, SeedQuestion{
		Text:        "Quel est le diagnostic le plus probable :",
		Type:        "MULTIPLE_CHOICE",
		Difficulty:  "MEDIUM",
		Points:      1,
		ClinicalCase: "**Cas clinique 7 (suite)**",
		Explanation: "Le tableau associe anémie macrocytaire, glossite de Hunter, signes neurologiques (Romberg), contexte auto-immun (hypothyroïdie, vitiligo) : c'est typiquement une anémie de Biermer (carence en B12 par gastrite auto-immune).",
		Answers: []SeedAnswer{
			{Text: "Anémie mégaloblastique par carence en Vit B12", IsCorrect: true},
			{Text: "Syndrome myélodysplasique", IsCorrect: false},
			{Text: "Anémie hémolytique auto-immune", IsCorrect: false},
			{Text: "Leucémie aigue", IsCorrect: false},
			{Text: "Aplasie médullaire", IsCorrect: false},
		},
	})

	return questions
}

// SeedTunis2026Exam seeds the F.M.Tunis 2026 Jour 1 exam
func SeedTunis2026Exam(ctx context.Context, pool *pgxpool.Pool) error {
	exam := GetTunis2026Exam()

	// Check if exam already exists
	exists, err := CheckExamExists(ctx, pool, exam.Title)
	if err != nil {
		return fmt.Errorf("failed to check if exam exists: %w", err)
	}
	if exists {
		fmt.Printf("Exam '%s' already exists, skipping...\n", exam.Title)
		return nil
	}

	// Insert exam
	examID, err := InsertExam(ctx, pool, exam)
	if err != nil {
		return fmt.Errorf("failed to insert exam: %w", err)
	}

	fmt.Printf("Successfully seeded exam '%s' with ID %d (%d questions)\n", exam.Title, examID, len(exam.Questions))
	return nil
}
