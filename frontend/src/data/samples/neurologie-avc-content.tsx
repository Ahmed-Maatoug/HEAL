"use client";

import { Box, Typography, List, ListItem, ListItemText } from "@mui/material";
import { ContentSection } from "@/components/course2/ContentSection";
import { FigurePlaceholder } from "@/components/course2/FigurePlaceholder";
import { ContentTable } from "@/components/course2/ContentTable";

export function NeurologieAvcContent() {
  return (
    <Box>
      {/* Objectifs */}
      <ContentSection id="objectifs" title="Objectifs" level={0}>
        <Typography variant="h6" fontWeight={600} gutterBottom>
          I. Accident Vasculaire Cerebral Ischemique :
        </Typography>
        <List dense>
          <ListItem>
            <ListItemText primary="1. Decrire la vascularisation arterielle de l'encephale." />
          </ListItem>
          <ListItem>
            <ListItemText primary="2. Decrire la somatotopie corticale des aires corticales primaires motrices et somesthesiques." />
          </ListItem>
          <ListItem>
            <ListItemText primary="3. Decrire les mecanismes de regulation du debit sanguin cerebral." />
          </ListItem>
          <ListItem>
            <ListItemText primary="4. Expliquer la physiopathologie de l'accident vasculaire cerebral ischemique." />
          </ListItem>
          <ListItem>
            <ListItemText primary="5. Citer les facteurs de risque d'un accident vasculaire cerebral ischemique." />
          </ListItem>
          <ListItem>
            <ListItemText primary="6. Etablir le diagnostic topographique de l'accident vasculaire cerebral ischemique a partir des donnees cliniques et radiologiques." />
          </ListItem>
        </List>
      </ContentSection>

      {/* Introduction */}
      <ContentSection id="introduction" title="Introduction" level={0}>
        <Typography variant="body1" paragraph>
          L'accident vasculaire cerebral (AVC) represente la premiere cause de handicap acquis de l'adulte,
          la deuxieme cause de demence et la troisieme cause de mortalite dans les pays industrialises.
          En France, on estime a 150 000 le nombre de nouveaux cas par an, avec une prevalence de 500 000 patients.
        </Typography>
        <Typography variant="body1" paragraph>
          L'AVC ischemique represente environ 80% des cas, contre 20% pour les AVC hemorragiques.
          La prise en charge precoce est essentielle car "Time is Brain" - chaque minute compte pour
          limiter l'etendue des lesions cerebrales et ameliorer le pronostic fonctionnel.
        </Typography>
        <Typography variant="body1" paragraph>
          La comprehension de la vascularisation cerebrale et de la physiopathologie de l'ischemie
          est fondamentale pour le diagnostic topographique et etiologique, ainsi que pour la prise
          en charge therapeutique optimale.
        </Typography>
      </ContentSection>

      {/* Vascularisation Arterielle */}
      <ContentSection
        id="vascularisation-arterielle"
        title="I. Vascularisation Arterielle"
        level={0}
      >
        <Typography variant="body1" paragraph>
          La vascularisation arterielle de l'encephale est assuree par deux systemes principaux :
          le systeme carotidien (anterieur) et le systeme vertebro-basilaire (posterieur).
          Ces deux systemes sont interconnectes par le polygone de Willis, permettant des voies
          de suppleance en cas d'occlusion.
        </Typography>

        {/* Systeme Carotidien */}
        <ContentSection
          id="systeme-carotidien"
          title="1. Systeme Carotidien (Anterieur)"
          level={1}
        >
          <Typography variant="body1" paragraph>
            Le systeme carotidien est responsable de la vascularisation de la majeure partie
            des hemispheres cerebraux (environ 70% du debit sanguin cerebral).
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText
                primary="Artere carotide interne"
                secondary="Se divise en artere cerebrale anterieure et artere cerebrale moyenne"
              />
            </ListItem>
            <ListItem>
              <ListItemText
                primary="Artere cerebrale anterieure (ACA)"
                secondary="Vascularise la face mediale des lobes frontaux et parietaux"
              />
            </ListItem>
            <ListItem>
              <ListItemText
                primary="Artere cerebrale moyenne (ACM)"
                secondary="Principale artere cerebrale, vascularise la convexite laterale"
              />
            </ListItem>
          </List>
        </ContentSection>

        {/* Systeme Vertebro-Basilaire */}
        <ContentSection
          id="systeme-vertebro-basilaire"
          title="2. Systeme Vertebro-Basilaire (Posterieur)"
          level={1}
        >
          <Typography variant="body1" paragraph>
            Le systeme vertebro-basilaire assure la vascularisation du tronc cerebral,
            du cervelet et des lobes occipitaux.
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText
                primary="Arteres vertebrales"
                secondary="Fusionnent pour former le tronc basilaire"
              />
            </ListItem>
            <ListItem>
              <ListItemText
                primary="Tronc basilaire"
                secondary="Donne les arteres cerebelleuses et se termine en arteres cerebrales posterieures"
              />
            </ListItem>
            <ListItem>
              <ListItemText
                primary="Arteres cerebrales posterieures (ACP)"
                secondary="Vascularisent les lobes occipitaux et la face inferieure des lobes temporaux"
              />
            </ListItem>
          </List>
        </ContentSection>

        {/* Territoires Vasculaires with Figure */}
        <ContentSection
          id="territoires-vasculaires"
          title="3. Principaux Territoires Vasculaires"
          level={1}
        >
          <Typography variant="body1" paragraph>
            La connaissance des territoires vasculaires est essentielle pour le diagnostic
            topographique des AVC. Chaque artere cerebrale irrigue un territoire specifique
            dont l'atteinte entraine des deficits neurologiques caracteristiques.
          </Typography>

          <FigurePlaceholder
            number="1"
            caption="Territoires arteriels cerebraux - Vue laterale et mediale"
            description="Schema representant les territoires vasculaires des arteres cerebrales anterieure (ACA), moyenne (ACM) et posterieure (ACP) sur les coupes axiales et sagittales du cerveau."
            height={300}
          />

          <Typography variant="body1" paragraph sx={{ mt: 3 }}>
            <strong>Territoire de l'ACA :</strong> Face mediale du lobe frontal et parietal,
            responsable de la motricite et sensibilite du membre inferieur controlateral.
          </Typography>
          <Typography variant="body1" paragraph>
            <strong>Territoire de l'ACM :</strong> Convexite laterale, incluant les aires
            motrices et sensitives de la face et du membre superieur, ainsi que les aires
            du langage (hemisphere dominant).
          </Typography>
          <Typography variant="body1" paragraph>
            <strong>Territoire de l'ACP :</strong> Lobe occipital et face inferieure du lobe
            temporal, responsable de la vision et de la memoire.
          </Typography>
        </ContentSection>
      </ContentSection>

      {/* Facteurs de Risque */}
      <ContentSection
        id="facteurs-risque"
        title="II. Facteurs de Risque"
        level={0}
      >
        <Typography variant="body1" paragraph>
          L'identification et la prise en charge des facteurs de risque sont essentielles
          pour la prevention primaire et secondaire des AVC ischemiques. Ces facteurs
          peuvent etre divises en facteurs modifiables et non modifiables.
        </Typography>

        {/* Non Modifiables */}
        <ContentSection
          id="fdr-non-modifiables"
          title="1. Facteurs Non Modifiables"
          level={1}
        >
          <List dense>
            <ListItem>
              <ListItemText
                primary="Age"
                secondary="Risque double tous les 10 ans apres 55 ans"
              />
            </ListItem>
            <ListItem>
              <ListItemText
                primary="Sexe masculin"
                secondary="Risque legerement plus eleve chez l'homme avant 75 ans"
              />
            </ListItem>
            <ListItem>
              <ListItemText
                primary="Antecedents familiaux"
                secondary="Risque augmente si AVC chez un parent au premier degre"
              />
            </ListItem>
            <ListItem>
              <ListItemText
                primary="Antecedent personnel d'AVC ou d'AIT"
                secondary="Risque de recidive de 10-15% la premiere annee"
              />
            </ListItem>
          </List>
        </ContentSection>

        {/* Modifiables with Table */}
        <ContentSection
          id="fdr-modifiables"
          title="2. Facteurs Modifiables"
          level={1}
        >
          <Typography variant="body1" paragraph>
            Les facteurs de risque modifiables representent la cible principale des
            strategies de prevention. Leur prise en charge permet de reduire
            significativement le risque d'AVC.
          </Typography>

          <ContentTable
            title="Principaux Facteurs de Risque Modifiables"
            headers={["Facteur de Risque", "Risque Relatif", "Recommandations"]}
            rows={[
              ["Hypertension arterielle", "4x", "PA cible < 140/90 mmHg (< 130/80 si diabete)"],
              ["Fibrillation auriculaire", "5x", "Anticoagulation selon score CHA2DS2-VASc"],
              ["Diabete", "2-3x", "HbA1c < 7%, controle des autres FDR"],
              ["Dyslipidemia", "1.5-2x", "LDL < 0.7 g/L en prevention secondaire"],
              ["Tabagisme", "2x", "Sevrage complet"],
              ["Obesite", "1.5x", "IMC cible 18.5-25 kg/m2"],
              ["Sedentarite", "1.5x", "Activite physique 30 min/jour"],
              ["Alcool excessif", "1.5-2x", "Consommation moderee (< 2 verres/jour)"],
            ]}
            caption="Tableau 1. Les principaux facteurs de risque modifiables des AVC ischemiques avec leur risque relatif et les objectifs therapeutiques recommandes."
          />

          <Typography variant="body1" paragraph sx={{ mt: 3 }}>
            <strong>Hypertension arterielle :</strong> C'est le facteur de risque le plus
            important. Le traitement antihypertenseur reduit le risque d'AVC de 30 a 40%.
          </Typography>
          <Typography variant="body1" paragraph>
            <strong>Fibrillation auriculaire :</strong> Responsable de 15 a 20% des AVC
            ischemiques. L'anticoagulation reduit le risque de 60 a 70%.
          </Typography>
        </ContentSection>
      </ContentSection>

      {/* Conclusion */}
      <ContentSection id="conclusion" title="Conclusion" level={0}>
        <Typography variant="body1" paragraph>
          L'AVC ischemique est une urgence medicale dont la prise en charge precoce
          conditionne le pronostic. La connaissance de la vascularisation cerebrale
          permet un diagnostic topographique precis, guide par la clinique et confirme
          par l'imagerie.
        </Typography>
        <Typography variant="body1" paragraph>
          La prevention repose sur l'identification et le controle des facteurs de
          risque modifiables, en particulier l'hypertension arterielle et la fibrillation
          auriculaire. La sensibilisation du public aux signes d'alerte (FAST) est
          essentielle pour reduire les delais de prise en charge.
        </Typography>
        <Typography variant="body1" paragraph>
          Les avancees therapeutiques recentes, notamment la thrombectomie mecanique,
          ont considerablement ameliore le pronostic des patients, renfor ant l'importance
          d'une filiere de soins organisee et reactive.
        </Typography>
      </ContentSection>
    </Box>
  );
}

export default NeurologieAvcContent;
