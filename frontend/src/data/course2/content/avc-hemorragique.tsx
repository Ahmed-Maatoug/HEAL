"use client";

import { Box, Typography, List, ListItem, ListItemText } from "@mui/material";
import { ContentSection } from "@/components/course2/ContentSection";
import { FigurePlaceholder } from "@/components/course2/FigurePlaceholder";
import { ContentTable } from "@/components/course2/ContentTable";

export function AVCHemorragiqueContent() {
  return (
    <Box>
      {/* Objectif 5: Facteurs de risque */}
      <ContentSection
        id="obj5-facteurs-risque-hemorragique"
        title="Objectif 5 : Citer les facteurs de risque d'un accident vasculaire cerebral hemorragique"
        level={1}
      >
        <Typography variant="body1" paragraph>
          Certains facteurs de risque sont communs avec l&apos;AVC ischemique.
        </Typography>

        <ContentSection id="fdr-non-modifiables-hem" title="1. Facteurs de risque non modifiables" level={2} showDivider={false}>
          <List dense>
            <ListItem>
              <ListItemText primary="L'age, le sexe masculin, l'ethnie" />
            </ListItem>
          </List>
        </ContentSection>

        <ContentSection id="fdr-modifiables-hem" title="2. Facteurs de risque modifiables" level={2} showDivider={false}>
          <List dense>
            <ListItem>
              <ListItemText primary="L'antecedent d'hypertension arterielle" />
            </ListItem>
            <ListItem>
              <ListItemText primary="La consommation d'alcool ou substances illicites (cocaine, cannabis, heroine, opiaces, amphetamines et solvants)" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Le traitement par anticoagulant" />
            </ListItem>
          </List>
        </ContentSection>
      </ContentSection>

      {/* Objectif 6: Diagnostic topographique */}
      <ContentSection
        id="obj6-diagnostic-topographique-hemorragique"
        title="Objectif 6 : Etablir le diagnostic topographique de l'accident vasculaire cerebral hemorragique a partir des donnees cliniques et radiologiques"
        level={1}
      >
        <Typography variant="body1" paragraph>
          Un AVC doit etre evoque devant un deficit neurologique focal brutal. C&apos;est l&apos;imagerie
          cerebrale qui va confirmer l&apos;origine hemorragique.
        </Typography>

        <Typography variant="body1" paragraph>
          En cas d&apos;hemorragies intra parenchymateuses, la symptomatologie ne repond pas a une
          systematisation arterielle et depend de la localisation de l&apos;hemorragie.
        </Typography>

        <Typography variant="body1" paragraph>
          <strong>Certains signes cliniques sont evocateurs mais non specifiques :</strong>
        </Typography>
        <List dense>
          <ListItem>
            <ListItemText primary="Cephalees" />
          </ListItem>
          <ListItem>
            <ListItemText primary="Nausees et/ou vomissements" />
          </ListItem>
          <ListItem>
            <ListItemText primary="Crise epileptique inaugurale" />
          </ListItem>
          <ListItem>
            <ListItemText primary="Troubles de la conscience precoces : consequences de l'HTIC ou de l'etendue de l'hemorragie" />
          </ListItem>
        </List>

        <Typography variant="body1" paragraph sx={{ mt: 2 }}>
          Neanmoins, la symptomatologie clinique ne permet pas de distinguer une hemorragie
          intraparenchymateuse d&apos;un infarctus cerebral de maniere fiable : <strong>l&apos;imagerie cerebrale
          est indispensable</strong>.
        </Typography>

        <Typography variant="body1" paragraph>
          On distingue les hemorragies intraparenchymateuses en fonction de leur localisation :
        </Typography>
        <List dense>
          <ListItem>
            <ListItemText primary="Hematomes profonds (noyaux gris) 50%" />
          </ListItem>
          <ListItem>
            <ListItemText primary="Hematomes superficiels (ou « lobaires ») 30-40%" />
          </ListItem>
          <ListItem>
            <ListItemText primary="Hematomes sous-tentoriels (protuberance, cervelet)" />
          </ListItem>
        </List>

        <FigurePlaceholder
          number="24"
          caption="Hemorragies intracerebrales. A. Hematome profond de l'HTA en scanner. B. Hematome profond de l'HTA en IRM (sequence T2*). C. Hematome lobaire de l'angiopathie amyloide en scanner. D. Hematome lobaire de l'angiopathie amyloide en IRM (sequence T2*)"
        />

        {/* Hematomes profonds */}
        <ContentSection
          id="hematomes-profonds"
          title="1. Hematomes profonds"
          level={2}
        >
          <Typography variant="body1" paragraph>
            <strong>Hematome capsulo-lenticulaire :</strong>
          </Typography>
          <Typography variant="body1" paragraph>
            C&apos;est la localisation preferentielle des hematomes provoques par l&apos;hypertension. On observe
            une paralysie du cote oppose a l&apos;hematome, associe a des troubles de la sensibilite et une
            deviation de la tete et des yeux vers la lesion si hematome volumineux.
          </Typography>

          <Typography variant="body1" paragraph>
            <strong>Hematome thalamique :</strong>
          </Typography>
          <Typography variant="body1" paragraph>
            Les symptomes se resument souvent a des troubles de la sensibilite de l&apos;hemicorps
            controlateral, des troubles de la vigilance, un deficit moteur controlateral non constant
            est en regle discret.
          </Typography>
        </ContentSection>

        {/* Hematomes lobaires */}
        <ContentSection
          id="hematomes-lobaires"
          title="2. Hematomes lobaires"
          level={2}
        >
          <List dense>
            <ListItem>
              <ListItemText primary="Hematome occipital → Hemianopsie laterale homonyme controlaterale" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Hematome frontal → Hemiplegie controlaterale + syndrome frontal + crises d'epilepsies frequentes" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Hematome temporal gauche → aphasie de Wernicke" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Hematome parietal gauche → troubles sensitifs controlateraux" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Hematome parietal droit → troubles sensitifs controlateraux + troubles du schema corporel et negligence de l'espace gauche" />
            </ListItem>
          </List>
        </ContentSection>

        {/* Hematomes sous-tentoriels */}
        <ContentSection
          id="hematomes-sous-tentoriels"
          title="3. Hematomes sous-tentoriels"
          level={2}
        >
          <Typography variant="body1" paragraph>
            <strong>Hematome du cervelet :</strong>
          </Typography>
          <Typography variant="body1" paragraph>
            Il se manifeste par un syndrome cerebelleux statique et/ou cinetique homolateral et
            represente une menace vitale majeure par risque de compression du 4eme ventricule
            cerebral (risque d&apos;hypertension intra-cranienne) et une compression du tronc cerebral (avec
            trouble de la commande centrale de la respiration et deces).
          </Typography>
          <Typography variant="body1" paragraph>
            Les signes d&apos;alerte annoncant les complications compressives doivent etre recherchees
            regulierement : troubles de la conscience (coma au maximum), troubles de la respiration,
            paralysie oculomotrice (avec diplopie), troubles de la motricite. En cas de compression
            averee, la mise en place d&apos;une derivation ventriculaire en urgence peut etre necessaire.
          </Typography>

          <Typography variant="body1" paragraph>
            <strong>Hematome de la protuberance :</strong>
          </Typography>
          <Typography variant="body1" paragraph>
            Il est gravissime, donnant une tetraplegie, des troubles vegetatifs, un coma menant souvent
            au deces.
          </Typography>
        </ContentSection>
      </ContentSection>

      {/* Objectif 8: Etiologies */}
      <ContentSection
        id="obj8-etiologies-hemorragique"
        title="Objectif 8 : Identifier les etiologies de l'accident vasculaire cerebral hemorragique selon l'age"
        level={1}
      >
        <ContentSection
          id="diagnostic-etiologique-hem"
          title="A. Diagnostic etiologique"
          level={2}
        >
          <Typography variant="body1" paragraph>
            Le bilan etiologique depend de l&apos;age du patient et de la localisation de l&apos;hematome.
            Il comprendra :
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText primary="Un bilan de coagulation (plaquettes, TP, TCA)" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Une IRM cerebrale" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Une angio-TDM ou angio-IRM cerebrale et, plus rarement, une angiographie conventionnelle (a la recherche d'une malformation vasculaire)" />
            </ListItem>
          </List>
        </ContentSection>

        <ContentSection
          id="etiologies-hem"
          title="B. Etiologies"
          level={2}
        >
          <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
            1. HTA chronique
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText primary="Cause de 50 % des hemorragies intraparenchymateuses" />
            </ListItem>
            <ListItem>
              <ListItemText primary="L'hemorragie intraparenchymateuse est secondaire a la rupture des arterioles perforantes, due a l'HTA chronique" />
            </ListItem>
            <ListItem>
              <ListItemText
                primary="L'hemorragie est typiquement profonde ; de localisation preferentielle :"
                secondary={
                  <Box component="span" sx={{ display: 'block', pl: 2 }}>
                    - Capsulolenticulaire ou thalamique<br />
                    - Protuberantielle<br />
                    - Cerebelleuse
                  </Box>
                }
              />
            </ListItem>
          </List>

          <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
            2. Rupture d&apos;une malformation vasculaire
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText primary="Elle ne concerne qu'environ 5 a 10 % des hemorragies intraparenchymateuses, mais au moins un tiers chez le sujet jeune" />
            </ListItem>
            <ListItem>
              <ListItemText
                primary="Il peut s'agir :"
                secondary={
                  <Box component="span" sx={{ display: 'block', pl: 2 }}>
                    - D&apos;une malformation arterioveineuse<br />
                    - D&apos;un anevrisme<br />
                    - D&apos;un cavernome (il peut etre isole ou multiples : cavernomatose)
                  </Box>
                }
              />
            </ListItem>
          </List>

          <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
            3. Trouble de l&apos;hemostase
          </Typography>
          <Typography variant="body1" paragraph>
            Le trouble peut etre :
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText primary="D'origine congenitale (hemophilie...)" />
            </ListItem>
            <ListItem>
              <ListItemText primary="D'origine acquise (traitements anticoagulants, alcoolisme chronique...)" />
            </ListItem>
          </List>
          <Typography variant="body1" paragraph>
            Parmi les causes acquises, l&apos;origine iatrogene est predominante : environ 10 % de l&apos;ensemble
            des hemorragies intraparenchymateuses sont lies a la prise d&apos;AVK (antivitamine K) au long
            cours. Le risque des antiplaquettaires est beaucoup plus faible.
          </Typography>

          <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
            4. Tumeurs cerebrales
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText primary="Cause de 5 a 10 % des hemorragies intraparenchymateuses. Les tumeurs malignes sont les plus concernees" />
            </ListItem>
            <ListItem>
              <ListItemText primary="L'hemorragie intraparenchymateuse est souvent revelatrice de la tumeur" />
            </ListItem>
          </List>

          <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
            5. Autres causes
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText primary="Angiopathie amyloide (hemorragies intraparenchymateuses lobaires recidivantes + deficit cognitif), cause frequente chez le sujet age" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Thrombose veineuse cerebrale" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Endocardite infectieuse (rupture d'anevrisme mycotique)" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Arterites cerebrales" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Meningo-encephalite herpetique" />
            </ListItem>
          </List>
        </ContentSection>

        <ContentSection
          id="etiologies-age-hem"
          title="C. Etiologies des AVC selon l'age"
          level={2}
        >
          <ContentTable
            title="Tableau III : Principales etiologies des AVC hemorragiques selon l'age"
            headers={["Sujet jeune", "Sujet age"]}
            rows={[
              ["Malformations vasculaires", "HTA"],
              ["HTA", "Angiopathie amyloide (hematome lobaire)"],
              ["Tumeur cerebrale", "Tumeur cerebrale"],
              ["Angeites cerebrales", "AVK.."],
              ["Anomalies de l'hemostase : AVK", ""],
            ]}
          />
        </ContentSection>
      </ContentSection>

      {/* Objectif 9: PEC phase aigue */}
      <ContentSection
        id="obj9-pec-aigue-hemorragique"
        title="Objectif 9 : Planifier la prise en charge therapeutique a la phase aigue de l'accident vasculaire cerebral hemorragique"
        level={1}
      >
        <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
          1. Tension arterielle
        </Typography>
        <Typography variant="body1" paragraph>
          L&apos;objectif tensionnel a la phase aigue doit etre <strong>inferieur a 140/90 mm Hg</strong> (diminuer la
          TA permet de reduire la croissance de l&apos;hemorragie).
        </Typography>

        <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
          2. Mesures generales
        </Typography>
        <List dense>
          <ListItem>
            <ListItemText primary="Certaines mesures generales sont communes pour les AVC ischemiques et hemorragiques. Il faut confirmer le diagnostic, hospitaliser le patient dans une unite neuro-vasculaire, verifier les troubles de la deglutition, surveiller la temperature, la SaO2, la glycemie, assurer au besoin une perfusion de serum physiologique et prevenir les troubles metaboliques" />
          </ListItem>
          <ListItem>
            <ListItemText primary="Il faut assurer le conditionnement du patient avec une surelevation de la tete (a 30°)" />
          </ListItem>
          <ListItem>
            <ListItemText primary="Traitement antalgique si cephalees (Paracetamol)" />
          </ListItem>
          <ListItem>
            <ListItemText primary="Nursing, kinesitherapie motrice precoce, prevention de l'ulcere gastrique de stress" />
          </ListItem>
          <ListItem>
            <ListItemText primary="Prevention de complications systemiques : HBPM a dose preventive a debuter 24 a 48 heures apres le debut des symptomes en fonction de l'etendue de l'hemorragie" />
          </ListItem>
        </List>

        <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
          3. Antagonisation
        </Typography>
        <List dense>
          <ListItem>
            <ListItemText primary="Hemorragie sous AVK : administration en urgence de complexe prothrombique humain (PPSB) + vitamine K adaptee au poids du patient" />
          </ListItem>
          <ListItem>
            <ListItemText primary="Hemorragie sous anticoagulants oraux directs (antithrombine, antiXa) : administration en urgence de PPSB et/ou d'antidote si possible" />
          </ListItem>
          <ListItem>
            <ListItemText primary="Hemorragie sous antiagregant plaquettaire : absence de demonstration du benefice de la transfusion de plaquettes" />
          </ListItem>
        </List>

        <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
          4. Autres mesures therapeutiques
        </Typography>
        <List dense>
          <ListItem>
            <ListItemText primary="Prise en charge de l'oedeme cerebral" />
          </ListItem>
          <ListItem>
            <ListItemText primary="Crise epileptique : pas de traitement preventif" />
          </ListItem>
          <ListItem>
            <ListItemText primary="Prise en charge neurochirurgicale rarement indiquee : hematome ou infarctus cerebelleux avec compression du tronc cerebral ou du IVe ventricule et risque d'engagement des amygdales cerebelleuses ou hydrocephalie aigue (derivation ventriculaire)" />
          </ListItem>
        </List>
      </ContentSection>

      {/* Objectif 10: Prevention */}
      <ContentSection
        id="obj10-prevention-hemorragique"
        title="Objectif 10 : Planifier la prise en charge au long cours et les mesures preventives des accidents vasculaires cerebraux hemorragiques"
        level={1}
      >
        <ContentSection
          id="prevention-secondaire-hem"
          title="A. Prevention secondaire des hemorragies intra parenchymateuses"
          level={2}
        >
          <Typography variant="body1" paragraph>
            Elle repose avant tout sur le traitement de l&apos;etiologie :
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText primary="Traitement de l'HTA" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Traitement endovasculaire ou chirurgical d'une malformation vasculaire" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Correction d'un trouble de la coagulation" />
            </ListItem>
          </List>
        </ContentSection>

        <ContentSection
          id="suivi-patient-hem"
          title="B. Suivi du patient"
          level={2}
        >
          <Typography variant="body1" paragraph>
            Comme pour l&apos;AVC ischemique un suivi est necessaire ayant pour objectifs: d&apos;evaluer les
            sequelles ; les complications neurologiques, le diagnostic etiologique ; le retentissement des
            facteurs de risque vasculaire sur les differents organes.
          </Typography>
        </ContentSection>
      </ContentSection>
    </Box>
  );
}
