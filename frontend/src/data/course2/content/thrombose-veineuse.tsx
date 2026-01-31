"use client";

import { Box, Typography, List, ListItem, ListItemText } from "@mui/material";
import { ContentSection } from "@/components/course2/ContentSection";
import { FigurePlaceholder } from "@/components/course2/FigurePlaceholder";

export function ThromboseVeineuseContent() {
  return (
    <Box>
      {/* Objectif 1: Vascularisation veineuse */}
      <ContentSection
        id="obj1-vascularisation-veineuse"
        title="Objectif 1 : Decrire la vascularisation veineuse de l'encephale"
        level={1}
      >
        <Typography variant="body1" paragraph>
          Les principales composantes du systeme veineux du cerveau sont :
        </Typography>
        <List dense>
          <ListItem>
            <ListItemText primary="Les veines cerebrales superieures superficielles qui drainent le sang des lobes frontaux et parietaux dans le sinus sagittal superieur (ou sinus longitudinal superieur)" />
          </ListItem>
          <ListItem>
            <ListItemText primary="Les veines cerebrales superficielles inferieures qui drainent le sang du lobe temporal et d'une partie du lobe occipital dans le sinus caverneux, petreux inferieur et transverse" />
          </ListItem>
          <ListItem>
            <ListItemText primary="Les veines cerebrales profondes" />
          </ListItem>
          <ListItem>
            <ListItemText primary="La veine de Galien (grande veine cerebrale) est constitue par la reunion des deux veines cerebrales internes et des deux veines cerebrales basales (ou de Rosenthal)" />
          </ListItem>
        </List>

        <FigurePlaceholder
          number="25"
          caption="Veines et sinus de la face laterale du cerveau"
        />

        <FigurePlaceholder
          number="26"
          caption="Veines et sinus de la face mediale du cerveau"
        />

        <FigurePlaceholder
          number="27"
          caption="Veines et sinus de la face inferieure du cerveau"
        />

        <Typography variant="body1" paragraph sx={{ mt: 2 }}>
          Les sinus veineux sont des canaux localises dans un dedoublement de la dure-mere. La
          fonction de ces sinus est de drainer le sang veineux du cerveau vers les veines jugulaires
          internes.
        </Typography>

        <Typography variant="body1" paragraph>
          <strong>Les principaux sinus veineux du cerveau sont :</strong>
        </Typography>
        <List dense>
          <ListItem>
            <ListItemText primary="Le sinus sagittal superieur (ou sinus longitudinal superieur) : il se trouve a la jonction voute cranienne-faux du cerveau et draine le sang des lobes frontaux et parietaux" />
          </ListItem>
          <ListItem>
            <ListItemText primary="Le sinus sagittal inferieur : il se trouve au bord libre de la faux du cerveau" />
          </ListItem>
          <ListItem>
            <ListItemText primary="Le sinus droit resulte de la reunion du sinus sagittal inferieur et de la veine de Galien" />
          </ListItem>
          <ListItem>
            <ListItemText primary="Le confluent des Sinus (Torcular = Pressoir d'Herophile) est le point ou sont en relation le sinus sagittal superieur, le sinus droit et les sinus transverses" />
          </ListItem>
          <ListItem>
            <ListItemText primary="Les sinus sigmoides sont la continuation des sinus transverses et aboutissent dans les veines jugulaires internes" />
          </ListItem>
          <ListItem>
            <ListItemText primary="Les sinus caverneux : se situent de part et d'autre de la selle turcique. Le sinus caverneux recoit la veine cerebrale superficielle moyenne, les veines ophtalmiques et le sinus spheno-parietal. Il se draine par les sinus petreux superieur et inferieur, vers la veine jugulaire interne" />
          </ListItem>
        </List>
      </ContentSection>

      {/* Objectif 7: Diagnostic topographique TVC */}
      <ContentSection
        id="obj7-diagnostic-tvc"
        title="Objectif 7 : Etablir le diagnostic topographique de la thrombose veineuse cerebrale a partir des donnees cliniques et radiologiques"
        level={1}
      >
        <Typography variant="body1" paragraph>
          Les thromboses veineuses cerebrales, sont rares (&lt; 2 % des AVC) mais doivent etre bien
          connues car elles sont accessibles a un traitement anticoagulant. Elles touchent un ou plusieurs
          sinus veineux, exceptionnellement une veine corticale. Elles peuvent provoquer ou non un
          infarctus cerebral, souvent avec composante hemorragique, dont la topographie ne correspond
          pas a un territoire arteriel.
        </Typography>

        {/* Symptomatologie */}
        <ContentSection
          id="symptomatologie-tvc"
          title="A. Symptomatologie"
          level={2}
        >
          <Typography variant="body1" paragraph>
            La triade <strong>cephalees-crises d&apos;epilepsie-deficit neurologique focal</strong> est fortement evocatrice du
            diagnostic. Ces trois signes peuvent etre isoles ou associes et leur installation peut etre aigue ou
            progressive sur quelques semaines. La grande variabilite des presentations cliniques peut rendre
            le diagnostic difficile.
          </Typography>

          <Typography variant="body1" paragraph>
            <strong>Les cephalees :</strong>
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText primary="Temoignent de l'HTIC" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Intenses ou moderees, permanentes ou intermittentes, diffuses ou focalisees" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Associees a un oedeme papillaire" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Parfois associees a des troubles de la conscience" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Isolees dans 25 % des thromboses veineuses cerebrales" />
            </ListItem>
          </List>

          <Typography variant="body1" paragraph>
            <strong>Les crises epileptiques :</strong>
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText primary="Focales ou generalisees" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Hemicorporelles a bascule, rares, mais evocatrices" />
            </ListItem>
          </List>

          <Typography variant="body1" paragraph>
            <strong>Les deficits neurologiques focaux :</strong>
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText primary="Inconstants et variables selon la localisation de la thrombose veineuse cerebrale" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Par exemple, deficits a bascule en cas de thrombose du sinus longitudinal superieur, ophtalmoplegies en cas de thrombose du sinus caverneux" />
            </ListItem>
          </List>
        </ContentSection>

        {/* Syndromes topographiques */}
        <ContentSection
          id="syndromes-topographiques"
          title="B. Syndromes topographiques"
          level={2}
        >
          <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
            1. Thrombose du sinus sagittal superieur
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText primary="HTIC isole +++" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Ou associee a des signes corticaux (deficit moteur, sensitif, crises epileptiques) en cas d'extension aux veines corticales (signes predominant aux MI +++, bilateraux, alternants ou simultanes +++)" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Parfois asymptomatique" />
            </ListItem>
          </List>

          <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
            2. Thrombose du sinus lateral
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            (complique souvent une otomastoidite)
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText primary="HTIC isolee" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Aphasie en cas d'extension a une veine temporale" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Atteinte du V (extension au sinus petreux superieur)" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Atteinte du VI (extension au sinus petreux inferieur)" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Paralysie des derniers NC (IX, X, XI), syndrome du trou dechire posterieur (extension au foramen jugulaire)" />
            </ListItem>
          </List>

          <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
            3. Thrombose du sinus caverneux
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            (apres infection cutanee a S. Aureus ou sinusite, infection dentaire ou amygdalienne)
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText primary="Unilaterale puis bilaterale" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Paralysie oculomotrice douloureuse (III, IV, VI)" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Exophtalmie" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Chemosis, ptosis" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Oedeme palpebral et conjonctival" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Atteinte V1" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Pronostic severe malgre ATB" />
            </ListItem>
          </List>

          <FigurePlaceholder
            number="28"
            caption="Sinus caverneux"
          />

          <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
            4. Thrombose des veines profondes
          </Typography>
          <Typography variant="body1" paragraph>
            Thrombose des veines cerebrales internes, des veines basilaires ou de la grande veine
            cerebrale de Galien :
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText primary="Troubles de vigilance" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Hypertonie extrapyramidale" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Paralysie oculomotrice" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Presentation pseudopsychiatrique (apathie)" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Evolution habituellement rapide" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Deces ou sequelles frequents" />
            </ListItem>
          </List>

          <Box sx={{ mt: 3, p: 2, bgcolor: 'grey.100', borderRadius: 1 }}>
            <Typography variant="body1" fontWeight="bold">
              Au total 4 grands tableaux :
            </Typography>
            <List dense>
              <ListItem>
                <ListItemText primary="- Syndrome encephalitique" />
              </ListItem>
              <ListItem>
                <ListItemText primary="- Signes focaux" />
              </ListItem>
              <ListItem>
                <ListItemText primary="- Syndrome d'HTIC" />
              </ListItem>
              <ListItem>
                <ListItemText primary="- Syndrome du sinus caverneux" />
              </ListItem>
            </List>
          </Box>
        </ContentSection>

        {/* Diagnostic */}
        <ContentSection
          id="diagnostic-tvc"
          title="C. Diagnostic"
          level={2}
        >
          <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
            1. IRM cerebrale
          </Typography>
          <Typography variant="body1" paragraph>
            C&apos;est l&apos;examen de reference, a realiser devant toute suspicion de thrombose veineuse
            cerebrale. Elle permet d&apos;apprecier :
          </Typography>

          <Typography variant="body1" paragraph>
            <strong>Le sinus thrombose :</strong>
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText primary="Hypersignal T1 et T2 et hyposignal T2* a la phase d'etat (subaigue)" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Absence de flux dans le sinus occlus en angio-RM veineuse" />
            </ListItem>
            <ListItem>
              <ListItemText primary="« Signe du delta » apres injection de gadolinium (prise de contraste de la paroi du sinus thrombose)" />
            </ListItem>
          </List>

          <Typography variant="body1" paragraph>
            <strong>Le retentissement sur le parenchyme cerebral :</strong>
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText primary="Oedeme cerebral" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Infarctus veineux" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Remaniement hemorragique" />
            </ListItem>
          </List>

          <Typography variant="body1" paragraph>
            <strong>Le retentissement ventriculaire :</strong> hydrocephalie
          </Typography>

          <Typography variant="body1" paragraph>
            <strong>Une orientation etiologique :</strong>
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText primary="Tumeur cerebrale comprimant un sinus (meningiome)" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Meningite chronique" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Pathologie locoregionale (ORL, mastoidite)" />
            </ListItem>
          </List>

          <Typography variant="h6" sx={{ mt: 3, mb: 1 }}>
            2. Scanner cerebral et angioscanner
          </Typography>
          <Typography variant="body1" paragraph>
            Moins sensible que l&apos;IRM, il peut montrer :
          </Typography>

          <Typography variant="body1" paragraph>
            <strong>Signes directs :</strong>
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText primary="Hyperdensite spontanee d'une structure veineuse : « signe de la corde » (pour les veines corticales) et de triangle dense (SSS) mais rare et precoce" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Apres injection : signe de « delta » vide au niveau du SSS (inconstant)" />
            </ListItem>
          </List>

          <Typography variant="body1" paragraph>
            <strong>Signes indirects :</strong>
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText primary="Prise de contraste anormale" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Oedeme cerebral" />
            </ListItem>
            <ListItem>
              <ListItemText primary="Infarctus veineux (sans topographie arterielle) avec parfois presence d'une hyperdensite spontanee (infarctus hemorragique). L'infarctus veineux est tres oedemateux et hemorragique" />
            </ListItem>
          </List>

          <Typography variant="body1" paragraph>
            L&apos;angio-scanner permet souvent de visualiser l&apos;occlusion d&apos;un sinus.
          </Typography>

          <FigurePlaceholder
            number="29"
            caption="Thrombose veineuse cerebrale. A. Thrombose du sinus lateral gauche en scanner sans injection. B. Infarctus veineux hemorragique en scanner. C. Infarctus veineux en sequence IRM FLAIR. D. Infarctus veineux avec remaniement hemorragique en sequence IRM T2*. E. Infarctus veineux avec remaniement hemorragique en sequence IRM de diffusion. F. Thrombose du sinus lateral gauche en sequence IRM T1 apres injection de gadolinium"
          />

          <Typography variant="h6" sx={{ mt: 3, mb: 1 }}>
            3. Examen du liquide cephalo-rachidien (LCR)
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText primary="Il est realise en l'absence de lesion intracranienne focale" />
            </ListItem>
            <ListItem>
              <ListItemText
                primary="Il peut montrer :"
                secondary={
                  <Box component="span" sx={{ display: 'block', pl: 2 }}>
                    - Une elevation de la pression d&apos;ouverture<br />
                    - Une hyperproteinorachie<br />
                    - Une pleiocytose de formule variable et quelques hematies
                  </Box>
                }
              />
            </ListItem>
            <ListItem>
              <ListItemText primary="Il apporte peu d'information sur le diagnostic positif mais peut orienter le diagnostic etiologique en identifiant une meningite. En outre, il peut soulager les cephalees liees a l'HTIC par defaut de resorption du LCR" />
            </ListItem>
          </List>
        </ContentSection>
      </ContentSection>
    </Box>
  );
}
