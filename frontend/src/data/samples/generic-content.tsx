"use client";

import { Box, Typography, List, ListItem, ListItemText } from "@mui/material";
import { ContentSection } from "@/components/course2/ContentSection";
import { FigurePlaceholder } from "@/components/course2/FigurePlaceholder";
import { ContentTable } from "@/components/course2/ContentTable";

interface GenericContentProps {
  certificationName: string;
  objectiveName: string;
}

export function GenericContent({ certificationName, objectiveName }: GenericContentProps) {
  return (
    <Box>
      {/* Objectifs */}
      <ContentSection id="objectifs" title="Objectifs" level={0}>
        <Typography variant="h6" fontWeight={600} gutterBottom>
          Objectifs pedagogiques :
        </Typography>
        <List dense>
          <ListItem>
            <ListItemText primary="1. Decrire les mecanismes physiopathologiques de la pathologie." />
          </ListItem>
          <ListItem>
            <ListItemText primary="2. Identifier les facteurs de risque et les elements de prevention." />
          </ListItem>
          <ListItem>
            <ListItemText primary="3. Reconnaitre les manifestations cliniques caracteristiques." />
          </ListItem>
          <ListItem>
            <ListItemText primary="4. Proposer une demarche diagnostique appropriee." />
          </ListItem>
          <ListItem>
            <ListItemText primary="5. Etablir une strategie therapeutique adaptee." />
          </ListItem>
          <ListItem>
            <ListItemText primary="6. Assurer le suivi et prevenir les complications." />
          </ListItem>
        </List>
      </ContentSection>

      {/* Introduction */}
      <ContentSection id="introduction" title="Introduction" level={0}>
        <Typography variant="body1" paragraph>
          Ce cours aborde les aspects fondamentaux de <strong>{objectiveName}</strong> dans le cadre
          de la certification en <strong>{certificationName}</strong>. La maitrise de ce sujet est
          essentielle pour la pratique clinique quotidienne.
        </Typography>
        <Typography variant="body1" paragraph>
          Cette pathologie represente un enjeu majeur de sante publique, necessitant une prise en
          charge multidisciplinaire et une formation continue des professionnels de sante. La
          comprehension des mecanismes sous-jacents permet d'optimiser le diagnostic et le traitement.
        </Typography>
        <Typography variant="body1" paragraph>
          L'objectif de ce cours est de fournir les connaissances necessaires pour une prise en
          charge optimale, depuis le diagnostic jusqu'au suivi a long terme du patient.
        </Typography>
      </ContentSection>

      {/* Section Principale */}
      <ContentSection
        id="section-principale"
        title="I. Section Principale"
        level={0}
      >
        <Typography variant="body1" paragraph>
          Cette section presente les elements cles de la pathologie, incluant la physiopathologie,
          les manifestations cliniques et les approches diagnostiques. La comprehension de ces
          concepts est fondamentale pour une prise en charge appropriee.
        </Typography>

        {/* Sous-section 1 avec Figure */}
        <ContentSection
          id="sous-section-1"
          title="1. Sous-section avec Figure"
          level={1}
        >
          <Typography variant="body1" paragraph>
            L'illustration ci-dessous presente les principaux elements anatomiques et
            physiopathologiques pertinents pour la comprehension de cette pathologie.
          </Typography>

          <FigurePlaceholder
            number="1"
            caption={`Schema illustrant les aspects cles de ${objectiveName}`}
            description="Representation schematique des elements anatomiques et des mecanismes physiopathologiques impliques dans cette pathologie."
            height={300}
          />

          <Typography variant="body1" paragraph sx={{ mt: 3 }}>
            <strong>Point cle 1 :</strong> L'identification precoce des signes cliniques permet
            une prise en charge rapide et ameliore significativement le pronostic.
          </Typography>
          <Typography variant="body1" paragraph>
            <strong>Point cle 2 :</strong> L'examen clinique rigoureux reste la pierre angulaire
            du diagnostic, oriente par l'anamnese et les facteurs de risque.
          </Typography>
          <Typography variant="body1" paragraph>
            <strong>Point cle 3 :</strong> Les examens complementaires confirment le diagnostic
            et permettent d'evaluer la severite de l'atteinte.
          </Typography>
        </ContentSection>

        {/* Sous-section 2 avec Tableau */}
        <ContentSection
          id="sous-section-2"
          title="2. Sous-section avec Tableau"
          level={1}
        >
          <Typography variant="body1" paragraph>
            Le tableau ci-dessous resume les principales caracteristiques diagnostiques et
            therapeutiques a connaitre pour cette pathologie.
          </Typography>

          <ContentTable
            title="Caracteristiques cliniques et prise en charge"
            headers={["Caracteristique", "Description", "Recommandations"]}
            rows={[
              ["Symptome principal", "Manifestation clinique predominante", "Evaluation systematique"],
              ["Signe clinique", "Element d'examen physique", "Recherche active"],
              ["Examen complementaire", "Imagerie ou biologie", "Prescription ciblee"],
              ["Traitement de premiere ligne", "Medicament ou intervention", "Selon les recommandations"],
              ["Suivi", "Modalites de surveillance", "Regulier et adapte"],
              ["Prevention", "Mesures preventives", "Education therapeutique"],
            ]}
            caption={`Tableau 1. Principaux elements de prise en charge de ${objectiveName}.`}
          />

          <Typography variant="body1" paragraph sx={{ mt: 3 }}>
            <strong>Recommandation 1 :</strong> La prise en charge doit etre personnalisee
            en fonction du profil du patient et des comorbidites associees.
          </Typography>
          <Typography variant="body1" paragraph>
            <strong>Recommandation 2 :</strong> Le suivi regulier permet de detecter
            precocement les complications et d'adapter le traitement.
          </Typography>
        </ContentSection>
      </ContentSection>

      {/* Conclusion */}
      <ContentSection id="conclusion" title="Conclusion" level={0}>
        <Typography variant="body1" paragraph>
          La maitrise de ce sujet est essentielle pour tout praticien. Une approche systematique
          du diagnostic et du traitement permet d'optimiser la prise en charge des patients.
        </Typography>
        <Typography variant="body1" paragraph>
          Les points cles a retenir sont : l'importance du diagnostic precoce, la necessite
          d'une prise en charge multidisciplinaire, et le role crucial de l'education
          therapeutique du patient.
        </Typography>
        <Typography variant="body1" paragraph>
          La formation continue et l'actualisation des connaissances sont indispensables
          pour une pratique medicale de qualite, en accord avec les dernieres recommandations
          des societes savantes.
        </Typography>
      </ContentSection>
    </Box>
  );
}

export default GenericContent;
