"use client";

import { Box, Typography, List, ListItem, ListItemText } from "@mui/material";
import { ContentSection } from "@/components/course2/ContentSection";
import { FigurePlaceholder } from "@/components/course2/FigurePlaceholder";
import { ContentTable } from "@/components/course2/ContentTable";

export function AVCIschemiqueContent() {
  return (
    <Box>
      {/* OBJECTIF 1 */}
      <ContentSection id="obj1-vascularisation-arterielle" title="Objectif 1 : Decrire la vascularisation arterielle de l'encephale" level={1}>
        <Typography variant="body1" paragraph>
          L&apos;encephale est vascularise par quatre grands axes arteriels : Les deux arteres carotides internes et les deux arteres vertebrales.
        </Typography>

        <ContentSection id="systeme-carotidien" title="1. Systeme carotidien (anterieur)" level={2} showDivider={false}>
          <Typography variant="body1" paragraph>
            L&apos;artere carotide interne donne naissance a :
          </Typography>
          <Typography variant="body1" component="div">
            <strong>a) 1 branche collaterale :</strong> Artere ophtalmique
          </Typography>
          <Typography variant="body1" component="div" sx={{ mt: 1 }}>
            <strong>b) 4 branches terminales :</strong>
          </Typography>
          <List dense sx={{ pl: 2 }}>
            <ListItem><ListItemText primary="Artere cerebrale anterieure" /></ListItem>
            <ListItem><ListItemText primary="Artere cerebrale moyenne" /></ListItem>
            <ListItem><ListItemText primary="Artere choroidienne anterieure" /></ListItem>
            <ListItem><ListItemText primary="Artere communicante posterieure" /></ListItem>
          </List>
        </ContentSection>

        <ContentSection id="systeme-vertebro-basilaire" title="2. Systeme vertebro-basilaire (posterieur)" level={2} showDivider={false}>
        <Typography variant="body1" paragraph>
          Les 2 arteres vertebrales naissent des arteres subclavieres et s&apos;unissent pour former le tronc basilaire :
        </Typography>
        <Typography variant="body1" component="div">
          <strong>a. Branches collaterales :</strong>
        </Typography>
        <List dense sx={{ pl: 2 }}>
          <ListItem>
            <ListItemText
              primary="Les arteres cerebelleuses :"
              secondary={
                <Box component="span" sx={{ display: 'block', pl: 2 }}>
                  - Artere cerebelleuse superieure<br />
                  - Artere cerebelleuse antero-inferieure (AICA)<br />
                  - Artere cerebelleuse postero-inferieure (PICA)
                </Box>
              }
            />
          </ListItem>
          <ListItem><ListItemText primary="Les arteres perforantes" /></ListItem>
        </List>
        <Typography variant="body1" component="div" sx={{ mt: 1 }}>
          <strong>b. Branches terminales :</strong> 2 Arteres cerebrales posterieures
        </Typography>

        <FigurePlaceholder number="1" caption="Arteres cervico-encephaliques" />
        </ContentSection>

        <ContentSection id="voies-suppleances" title="3. Voies de suppleances" level={2} showDivider={false}>
        <Typography variant="body1" paragraph>
          Pour proteger le cerveau en cas d&apos;occlusion arterielle :
        </Typography>
        <Typography variant="body1" component="div">
          <strong>a. Le polygone de Willis :</strong>
        </Typography>
        <Typography variant="body1" paragraph>
          Ces deux systemes vasculaires sont anastomoses a la base du cerveau en un cercle arteriel anastomotique : le polygone de Willis.
        </Typography>
        <Typography variant="body1" paragraph>
          Le polygone de Willis est forme par :
        </Typography>
        <List dense>
          <ListItem><ListItemText primary="En avant par les arteres cerebrales anterieures et l'artere communicante anterieure" /></ListItem>
          <ListItem><ListItemText primary="En arriere : les 2 arteres cerebrales posterieures" /></ListItem>
          <ListItem><ListItemText primary="Lateralement : les 2 arteres communicantes posterieures" /></ListItem>
        </List>
        <Typography variant="body1" paragraph>
          Il assure ainsi la communication entre les 2 systemes carotidiens grace a l&apos;artere communicante anterieure et entre le systeme carotidien et vertebro-basilaire par les arteres communicantes posterieures.
        </Typography>

        <FigurePlaceholder number="2" caption="Vue superieure du Polygone de Willis" />

        <Typography variant="body1" component="div" sx={{ mt: 2 }}>
          <strong>b. Les anastomoses entre les arteres carotides interne (ACI) et externe (ACE) :</strong>
        </Typography>
        <Typography variant="body1" paragraph>
          Dans l&apos;orbite entre l&apos;artere ophtalmique (branche de l&apos;ACI) et l&apos;artere faciale (branche de l&apos;ACE).
        </Typography>
        <Typography variant="body1" component="div">
          <strong>c. Les anastomoses corticales (collaterales) :</strong>
        </Typography>
        <Typography variant="body1" paragraph>
          Entre 2 arteres voisines a la convexite du cerveau : variables d&apos;un sujet a un autre. Elles peuvent etre visibles a l&apos;imagerie cerebrale et conditionnent l&apos;etendue et le pronostic de l&apos;AVCI a la phase aigue.
        </Typography>
        </ContentSection>

        <ContentSection id="territoires-vasculaires" title="4. Principaux territoires vasculaires" level={2} showDivider={false}>

        <Typography variant="body1" component="div" sx={{ mt: 2 }}>
          <strong>Artere cerebrale anterieure (ACA) :</strong>
        </Typography>
        <List dense sx={{ pl: 2 }}>
          <ListItem><ListItemText primary="Territoire superficiel : vascularise la face interne du lobe frontal, du lobe parietal, gyrus cingulaire, et les 7/8 anterieurs du corps calleux." /></ListItem>
          <ListItem><ListItemText primary="Territoire profond : tete du noyau caude, putamen, septum pellucidum." /></ListItem>
        </List>

        <Typography variant="body1" component="div" sx={{ mt: 2 }}>
          <strong>Artere cerebrale moyenne (ACM) :</strong>
        </Typography>
        <List dense sx={{ pl: 2 }}>
          <ListItem><ListItemText primary="Territoire superficiel : vascularise la majorite de la face laterale du cerveau : face laterale du lobe frontal, parietal et temporal et l'insula." /></ListItem>
          <ListItem><ListItemText primary="Territoire profond : capsule externe, capsule interne, noyau lenticulaire et noyau caude (tete et corps)." /></ListItem>
        </List>

        <Typography variant="body1" component="div" sx={{ mt: 2 }}>
          <strong>Artere choroidienne anterieure :</strong>
        </Typography>
        <List dense sx={{ pl: 2 }}>
          <ListItem><ListItemText primary="Territoire superficiel : Uncus de l'hippocampe, amygdale temporale" /></ListItem>
          <ListItem><ListItemText primary="Territoire profond : Thalamus, tractus optique, capsule interne (bras posterieur), queue du noyau caude et le pallidum." /></ListItem>
        </List>

        <Typography variant="body1" component="div" sx={{ mt: 2 }}>
          <strong>Artere cerebrale posterieure (ACP) :</strong>
        </Typography>
        <List dense sx={{ pl: 2 }}>
          <ListItem>
            <ListItemText
              primary="Territoire superficiel :"
              secondary="Cortex temporal infero-interne, lobe occipital. Splenium du corps calleux."
            />
          </ListItem>
          <ListItem>
            <ListItemText
              primary="Territoire profond :"
              secondary="Thalamus. Region sous-thalamique et pedoncules cerebraux. Plexus choroides."
            />
          </ListItem>
        </List>

        <FigurePlaceholder number="3" caption="Territoires arteriels superficiels du cerveau (face mediale)" />
        <FigurePlaceholder number="4" caption="Territoires arteriels superficiels du cerveau (face laterale)" />
        <FigurePlaceholder number="5" caption="Territoire arteriel profond du cerveau" />
        </ContentSection>

        <ContentSection id="vascularisation-tronc-cervelet" title="5. Vascularisation du tronc cerebral et cervelet" level={2} showDivider={false}>
        <Typography variant="body1" paragraph>
          La vascularisation arterielle du tronc cerebral est assuree par trois types de branches issues des arteres vertebrales et du tronc basilaire :
        </Typography>
        <List dense>
          <ListItem><ListItemText primary="Les arteres paramedianes, branches courtes, prennent en charge les territoires paramediaux du tronc cerebral" /></ListItem>
          <ListItem><ListItemText primary="Les arteres circonferentielles courtes pour le territoire lateral du tronc cerebral" /></ListItem>
          <ListItem><ListItemText primary="Les arteres circonferentielles longues ou arteres cerebelleuses pour le cervelet et la partie posterieure du tronc cerebral" /></ListItem>
        </List>
        <Typography variant="body1" paragraph sx={{ mt: 2 }}>
          La vascularisation arterielle du cervelet est assuree par :
        </Typography>
        <List dense>
          <ListItem><ListItemText primary="Artere cerebelleuse superieure : vascularise la face superieure des hemispheres cerebelleux et le vermis cerebelleux superieur." /></ListItem>
          <ListItem><ListItemText primary="PICA : vascularise le plexus choroide du 4eme ventricule, la partie postero-inferieure des hemispheres cerebelleux et le vermis cerebelleux inferieur." /></ListItem>
          <ListItem><ListItemText primary="AICA : vascularise la partie antero-inferieure des hemispheres cerebelleux." /></ListItem>
        </List>

        <FigurePlaceholder number="6" caption="Vascularisation du tronc cerebral et du cervelet" />
        </ContentSection>
      </ContentSection>

      {/* OBJECTIF 2 */}
      <ContentSection id="obj2-somatotopie" title="Objectif 2 : Decrire la somatotopie corticale des aires corticales primaires motrices et somesthesiques" level={1}>
        <ContentSection id="aires-corticales-motrices" title="I. Aires corticales motrices" level={2} showDivider={false}>
          <ContentSection id="aire-somato-motrice" title="1. Aire somato-motrice de la motricite volontaire" level={2} showDivider={false}>
            <Typography variant="body1" paragraph>
              C&apos;est l&apos;aire 4 situee dans le gyrus pre-central (circonvolution frontale ascendante) ou l&apos;ensemble du corps s&apos;y projette de facon inversee (Homunculus moteur). La surface corticale correspondante a un territoire vasculaire est en rapport avec son importance fonctionnelle. Les doigts par exemple sont tres representes.
            </Typography>

            <FigurePlaceholder number="7" caption="Representation corticale motrice (aire 4)" />
          </ContentSection>

          <ContentSection id="autres-aires-motrices" title="2. Autres Aires motrices" level={2} showDivider={false}>
            <List dense>
              <ListItem><ListItemText primary="Les aires pre-motrices et motrices supplementaires (l'aire 6 de Brodmann : aires d'elaboration et de programmation motrice)." /></ListItem>
              <ListItem><ListItemText primary="Les aires cortico-oculo-cephalogyres correspondant a l'aire 8 de Brodmann. Ces aires sont dediees aux mouvements conjugues des yeux associes aux mouvements de la tete." /></ListItem>
            </List>

            <FigurePlaceholder number="8" caption="Localisation des aires corticales motrices" />
          </ContentSection>
        </ContentSection>

        <ContentSection id="aires-corticales-somesthesiques" title="II. Aires corticales somesthesiques" level={2} showDivider={false}>
          <Typography variant="body1" paragraph>
            L&apos;Aire somato sensitive (aire 3) est situee dans le gyrus post-central (circonvolution parietale ascendante). L&apos;ensemble du corps s&apos;y projette renverse (homunculus sensitif). Associees a cette aire 3 se trouvent l&apos;aire somato-psychique de perception (1) et d&apos;interpretation (2) et l&apos;aire somato-gnosique de reconnaissance (5).
          </Typography>

          <FigurePlaceholder number="9" caption="Representation corticale somesthesique" />
        </ContentSection>

        <ContentSection id="aires-corticales-langage" title="III. Aires corticales du langage" level={2} showDivider={false}>
          <Typography variant="body1" paragraph>
            Concernant les aires du langage (situes au niveau de l&apos;hemisphere dominant), on distingue l&apos;aire de Broca au niveau de la 3eme circonvolution frontale et l&apos;aire de Wernicke localisee dans le lobe temporal entre le cortex auditif primaire et le lobule parietal inferieur. L&apos;aire de Broca est la zone associee a la production des mots parles alors que, l&apos;aire de Wernicke, est associee a la comprehension de ces mots.
          </Typography>

          <FigurePlaceholder number="11" caption="Localisation des aires du langage" />
        </ContentSection>
      </ContentSection>

      {/* OBJECTIF 3 */}
      <ContentSection id="obj3-regulation-dsc" title="Objectif 3 : Decrire les mecanismes de regulation du debit sanguin cerebral" level={1}>
        <Typography variant="body1" paragraph>
          <strong>La pression de perfusion cerebrale (PPC)</strong> est definie par la difference entre la pression d&apos;entree de la circulation cerebrale representee par la pression arterielle moyenne (PAM) et la pression de sortie representee par la pression intracranienne (PIC).
        </Typography>
        <Typography variant="body1" paragraph>
          <strong>Le debit sanguin cerebral (DSC)</strong> est globalement proportionnel a la PPC avec un plateau d&apos;autoregulation au niveau duquel le DSC est constant et normal (50 ml/min/100g) pour une PPC variant entre 50 et 150 mm Hg.
        </Typography>
        <Typography variant="body1" paragraph>
          <strong>Autoregulation du DSC :</strong> C&apos;est la propriete que possede les vaisseaux du cerveau de mobiliser activement leur diametre en reponse a une variation de la pression de perfusion. Il s&apos;agit d&apos;un mecanisme de protection tendant a eviter l&apos;ischemie en cas de chute de la pression arterielle, d&apos;empecher le dommage capillaire et la formation d&apos;oedeme en cas d&apos;hypertension arterielle.
        </Typography>
        <Typography variant="body1" paragraph>
          Les seuils inferieurs et superieurs de l&apos;autoregulation se situent entre 50 et 150 mm de Hg. Au-dela il y a une perte de l&apos;autoregulation, le DSC suit passivement les variations de pression de perfusion cerebrale. La mise en route du processus d&apos;autoregulation est tres rapide, le diametre des vaisseaux se modifie quelques secondes apres un changement brutal de pression de perfusion cerebrale et en dizaine de secondes le DSC retrouve son niveau de depart.
        </Typography>

        <FigurePlaceholder number="12" caption="Autoregulation du DSC" />

        <Typography variant="body1" paragraph sx={{ mt: 2, fontWeight: 600, color: 'error.main' }}>
          Ischemie cerebrale = Perte de l&apos;autoregulation cerebrale
        </Typography>
      </ContentSection>

      {/* OBJECTIF 4 */}
      <ContentSection id="obj4-physiopathologie-ischemique" title="Objectif 4 : Expliquer la physiopathologie de l'accident vasculaire cerebral ischemique" level={1}>
        <Typography variant="body1" paragraph>
          <strong>Deux mecanismes principaux :</strong>
        </Typography>
        <List dense>
          <ListItem><ListItemText primary="Le plus souvent, il s'agit de l'occlusion d'une artere, generalement par thrombose et/ou embolie (d'origine cardiaque ou forme dans un vaisseau plus grand (embole arterio-arteriel))." /></ListItem>
          <ListItem><ListItemText primary="Plus rarement, le mecanisme est hemodynamique, lie a une hypoperfusion locale (en aval d'une stenose serree par exemple) ou a une hypoperfusion globale lors d'une perturbation de la circulation systemique (hypotension arterielle severe)." /></ListItem>
        </List>
        <Typography variant="body1" paragraph>
          Le fonctionnement cerebral necessite un apport sanguin constant en oxygene et en glucose. En raison de l&apos;absence de reserve en ces deux substrats, toute reduction aigue du flux arteriel cerebral sera responsable d&apos;une souffrance du parenchyme cerebral situe dans le territoire de l&apos;artere occluse et l&apos;ischemie cerebrale. D&apos;ou la necessite de maintenir une pression de perfusion cerebrale optimale grace au maintien d&apos;une pression arterielle elevee a la phase aigue.
        </Typography>
        <Typography variant="body1" paragraph>
          Cette ischemie cerebrale peut etre :
        </Typography>
        <List dense>
          <ListItem><ListItemText primary="Purement fonctionnelle entrainant des perturbations du metabolisme des neurones sans aller jusqu'a leurs destructions → accident ischemique transitoire (AIT)." /></ListItem>
          <ListItem><ListItemText primary="Lie a une destruction tissulaire → infarctus : accident ischemique constitue (AIC)." /></ListItem>
        </List>

        <Typography variant="body1" paragraph sx={{ mt: 2 }}>
          <strong>On distingue 3 zones selon le DSC (valeur normale 50 ml/min/100g) :</strong>
        </Typography>
        <List dense>
          <ListItem>
            <ListItemText
              primary="Oligemie (DSC entre 20 et 50 ml/100g/min)"
              secondary="Tissu fonctionnellement intact grace a l'augmentation du taux de l'extraction de l'O2."
            />
          </ListItem>
          <ListItem>
            <ListItemText
              primary="Penombre ischemique (DSC entre 10 et 20ml/100g/min)"
              secondary="Le DSC est suffisant pour assurer la survie des cellules, mais ne permet pas d'assurer leur fonctionnement. Cette zone est responsable de signes deficitaires. Ils peuvent regresser en cas de restauration rapide du DSC par les techniques de revascularisation (thrombolyse IV et/ou thrombectomie mecanique)."
            />
          </ListItem>
          <ListItem>
            <ListItemText
              primary="Infarctus (DSC < 10ml/100g/min)"
              secondary="Zone de necrose irreversible avec mort neuronale. L'etendue et la severite des lesions dependent de la capacite de suppleance des systemes anastomotiques et du delai de recanalisation."
            />
          </ListItem>
        </List>

        <FigurePlaceholder number="13" caption="Oligemie, penombre et infarctus. Plus on progresse dans le temps, plus l'infarctus se constitue vite = 'TIME IS BRAIN' → la zone de penombre se transforme dans un delai moyen de 4H30 en zone de necrose irreversible" />

        <Typography variant="body1" paragraph sx={{ mt: 2 }}>
          L&apos;infarctus cerebral donne lieu a un oedeme cerebral qui est d&apos;abord <strong>cytotoxique</strong> (anoxie tissulaire) puis <strong>vasogenique</strong> (par rupture de la barriere hemato-encephalique). Cet oedeme atteint son maximum entre le 3eme et le 5eme jour puis regresse.
        </Typography>
      </ContentSection>

      {/* OBJECTIF 5 */}
      <ContentSection id="obj5-facteurs-risque-ischemique" title="Objectif 5 : Citer les facteurs de risque d'un accident vasculaire cerebral ischemique" level={1}>
        <ContentSection id="fdr-non-modifiables-isch" title="a. Facteurs de risque non modifiables" level={2} showDivider={false}>
          <List dense>
            <ListItem><ListItemText primary="L'age : L'age est un facteur de risque important. En effet apres 55 ans, le risque d'AVC se multiplie par 2 pour chaque decennie." /></ListItem>
            <ListItem><ListItemText primary="Le sexe : Les taux d'incidence sont multiplies par 1,25 chez l'homme." /></ListItem>
            <ListItem><ListItemText primary="Les antecedents familiaux : un antecedent maternel ou paternel d'AVC multiplie par deux le risque d'atteinte chez les descendants." /></ListItem>
            <ListItem><ListItemText primary="L'ethnie : Des facteurs ethniques sont egalement intervenus, les taux d'incidence sont multiplies par 2,4 chez les noirs et par 1,6 chez les hispaniques, par rapport aux blancs." /></ListItem>
          </List>
        </ContentSection>

        <ContentSection id="fdr-modifiables-isch" title="b. Facteurs de risque modifiables" level={2} showDivider={false}>
          <List dense>
            <ListItem><ListItemText primary="L'antecedent d'hypertension arterielle, qui contribue a 40% au risque d'AVC" /></ListItem>
            <ListItem><ListItemText primary="Un diabete" /></ListItem>
            <ListItem><ListItemText primary="La fibrillation atriale" /></ListItem>
            <ListItem><ListItemText primary="Hypercholesterolemie ou hypertriglyceridemie" /></ListItem>
            <ListItem><ListItemText primary="Le tabagisme, qui triple le risque d'AVC" /></ListItem>
            <ListItem><ListItemText primary="La consommation d'alcool ou substances illicites (cocaine, cannabis, heroine, opiaces, amphetamines et solvants)" /></ListItem>
            <ListItem><ListItemText primary="Le manque d'activite physique (sedentarite)" /></ListItem>
            <ListItem><ListItemText primary="L'obesite abdominale (syndrome metabolique)" /></ListItem>
            <ListItem><ListItemText primary="Une alimentation non equilibree" /></ListItem>
            <ListItem><ListItemText primary="La migraine avec aura : risque augmente si tabagisme et/ou prise de contraceptif oral" /></ListItem>
            <ListItem><ListItemText primary="Les facteurs psychosociaux (stress, depression, isolement social...)" /></ListItem>
          </List>
        </ContentSection>
      </ContentSection>

      {/* OBJECTIF 6 */}
      <ContentSection id="obj6-diagnostic-topographique-ischemique" title="Objectif 6 : Etablir le diagnostic topographique de l'accident vasculaire cerebral ischemique" level={1}>
        <Typography variant="body1" paragraph>
          Avant d&apos;etablir le diagnostic topographique, la demarche diagnostique doit debuter par le diagnostic positif.
        </Typography>
        <Typography variant="body1" paragraph>
          <strong>Un AVC doit etre evoque devant un :</strong>
        </Typography>
        <List dense>
          <ListItem><ListItemText primary="Deficit neurologique : seules les pertes de fonctions (motricite, sensibilite, vision, audition, langage...) sont a prendre en compte" /></ListItem>
          <ListItem><ListItemText primary="Focal : la perte de fonction correspond a la lesion d'une structure anatomique cerebrale donnee" /></ListItem>
          <ListItem>
            <ListItemText
              primary="D'apparition brutale :"
              secondary={
                <Box component="span">
                  - Le plus souvent le deficit neurologique focal apparait sans prodromes et est d&apos;emblee maximal. Il peut etre decouvert au reveil (wake up stroke).<br />
                  - Le deficit peut rester stable ou s&apos;ameliorer progressivement.<br />
                  - Des paliers d&apos;aggravation successifs sont possibles.
                </Box>
              }
            />
          </ListItem>
        </List>
        <Typography variant="body1" paragraph sx={{ fontWeight: 600, color: 'error.main' }}>
          La nature ischemique ou hemorragique de l&apos;AVC ne peut etre confirmee que par l&apos;imagerie cerebrale.
        </Typography>

        <ContentSection id="avc-constitues" title="1. AVC ischemiques constitues" level={2} showDivider={false}>
          <Typography variant="body1" paragraph>
            On distingue :
        </Typography>
        <List dense>
          <ListItem><ListItemText primary="Infarctus cerebraux carotidiens de la circulation anterieure" /></ListItem>
          <ListItem><ListItemText primary="Infarctus cerebraux vertebro-basilaires de la circulation posterieure" /></ListItem>
          <ListItem><ListItemText primary="Petits infarctus profonds (ou 'lacunes')" /></ListItem>
          <ListItem><ListItemText primary="Infarctus cerebraux jonctionnels (entre deux territoires arteriels)" /></ListItem>
        </List>

        <FigurePlaceholder number="14" caption="Les territoires arteriels du cerveau" />

        <Typography variant="body1" component="div" sx={{ mt: 3, fontWeight: 600 }}>
          a. Infarctus cerebraux carotidiens
        </Typography>
        <Typography variant="body1" paragraph>
          Les symptomes deficitaires moteurs et sensitifs et l&apos;hemianopsie laterale homonyme sont controlateraux a la lesion cerebrale. Exception : l&apos;occlusion de l&apos;artere ophtalmique, qui provoque une cecite homolaterale a la lesion.
        </Typography>
        <Typography variant="body1" paragraph>
          <strong>Les Infarctus cerebraux sylviens (territoire de l&apos;artere cerebrale moyenne) :</strong> les plus frequents. On les differencie en infarctus cerebral superficiel, profond ou total.
        </Typography>

        <FigurePlaceholder number="15" caption="Infarctus cerebraux dans le territoire carotidien (IRM sequence diffusion). A. Sylvien superficiel gauche. B. Sylvien profond droit. C. Sylvien total gauche. D. Cerebral anterieur droit." />

        <Typography variant="body1" component="div" sx={{ mt: 2, fontWeight: 600 }}>
          Infarctus cerebral sylvien superficiel :
        </Typography>
        <Typography variant="body1">Du cote controlateral :</Typography>
        <List dense>
          <ListItem><ListItemText primary="Hemiplegie a predominance brachio-faciale" /></ListItem>
          <ListItem><ListItemText primary="Troubles sensitifs dans le territoire paralyse" /></ListItem>
          <ListItem><ListItemText primary="Hemianopsie laterale homonyme" /></ListItem>
        </List>
        <Typography variant="body1" paragraph>
          L&apos;atteinte de l&apos;hemisphere majeur comporte : une aphasie d&apos;expression (motrice) et non fluente (Broca) en cas d&apos;infarctus anterieur ; une aphasie de comprehension (sensorielle) et fluente (Wernicke) en cas d&apos;infarctus posterieur ; une apraxie ideomotrice (atteinte parietale).
        </Typography>
        <Typography variant="body1" paragraph>
          L&apos;atteinte de l&apos;hemisphere mineur se manifeste par un syndrome d&apos;Anton-Babinski : Anosognosie, Hemiasomatognosie, Heminegligence.
        </Typography>

        <Typography variant="body1" component="div" sx={{ mt: 2, fontWeight: 600 }}>
          Infarctus cerebral sylvien profond :
        </Typography>
        <Typography variant="body1" paragraph>
          Du cote controlateral : Hemiplegie massive proportionnelle (atteinte de la capsule interne).
        </Typography>

        <Typography variant="body1" component="div" sx={{ mt: 2, fontWeight: 600 }}>
          Infarctus cerebral sylvien total :
        </Typography>
        <List dense>
          <ListItem><ListItemText primary="Hemiplegie massive et proportionnelle + hemianesthesie a predominance brachio-faciale du cote controlateral" /></ListItem>
          <ListItem><ListItemText primary="Aphasie globale en cas d'atteinte de l'hemisphere majeur ou heminegligence en cas d'atteinte de l'hemisphere mineur" /></ListItem>
          <ListItem><ListItemText primary="Hemianopsie laterale homonyme" /></ListItem>
          <ListItem><ListItemText primary="Deviation conjuguee de la tete et des yeux vers la lesion" /></ListItem>
          <ListItem><ListItemText primary="Troubles de la conscience initiale frequents" /></ListItem>
        </List>

        <Typography variant="body1" component="div" sx={{ mt: 2, fontWeight: 600 }}>
          Infarctus cerebral dans le territoire de l&apos;artere cerebrale anterieure :
        </Typography>
        <List dense>
          <ListItem><ListItemText primary="Hemiplegie a predominance crurale avec troubles sensitifs du cote controlateral" /></ListItem>
          <ListItem><ListItemText primary="Syndrome frontal (apathie, indifference, grasping reflexe controlateral)" /></ListItem>
          <ListItem><ListItemText primary="En cas d'atteinte bilaterale et complete : mutisme akinetique, incontinence urinaire, paraplegie" /></ListItem>
        </List>

        <Typography variant="body1" component="div" sx={{ mt: 2, fontWeight: 600 }}>
          Infarctus cerebral dans le territoire de l&apos;artere choroidienne anterieure :
        </Typography>
        <Typography variant="body1" paragraph>
          Du cote controlateral : triade inconstante (3 H) - Hemiplegie massive et proportionnelle, Hemianesthesie, Hemianopsie laterale homonyme.
        </Typography>

        <Typography variant="body1" component="div" sx={{ mt: 3, fontWeight: 600 }}>
          b. Infarctus cerebraux vertebro-basilaires
        </Typography>

        <FigurePlaceholder number="16" caption="Infarctus dans le territoire vertebro-basilaire (IRM sequence de diffusion). A. Cerebral posterieur droite. B. Cerebraux posterieurs droit et gauche. C. Cerebelleux et territoire d'une perforante du tronc cerebral." />

        <Typography variant="body1" component="div" sx={{ mt: 2, fontWeight: 600 }}>
          Infarctus cerebral dans le territoire de l&apos;artere cerebrale posterieure :
        </Typography>
        <Typography variant="body1" paragraph>
          <strong>Territoire superficiel :</strong> En cas d&apos;atteinte unilaterale : Hemianopsie laterale homonyme souvent isolee. En cas d&apos;atteinte bilaterale : cecite corticale, syndrome de Korsakoff.
        </Typography>
        <Typography variant="body1" paragraph>
          <strong>Territoire profond (Syndrome thalamique) :</strong> Troubles sensitifs a tous les modes de l&apos;hemicorps controlateral ; Parfois douleurs intenses d&apos;apparition secondaire ; Rarement, mouvements anormaux de la main.
        </Typography>

        <Typography variant="body1" component="div" sx={{ mt: 2, fontWeight: 600 }}>
          Infarctus cerebraux sous-tentoriels :
        </Typography>
        <Typography variant="body1" paragraph>
          Responsables de lesions du tronc cerebral et/ou du cervelet par occlusion des arteres perforantes du tronc basilaire ou des branches des arteres cerebelleuses.
        </Typography>

        <Typography variant="body1" component="div" sx={{ mt: 2, fontWeight: 600 }}>
          Syndrome de Wallenberg (ou syndrome alterne sensitif) :
        </Typography>
        <Typography variant="body1" paragraph>
          C&apos;est le syndrome alterne le plus frequent. Il est la consequence d&apos;un infarctus de la partie laterale et posterieure du bulbe.
        </Typography>
        <Typography variant="body1">Du cote de la lesion :</Typography>
        <List dense>
          <ListItem><ListItemText primary="Syndrome de Claude Bernard-Horner : atteinte de la voie sympathique" /></ListItem>
          <ListItem><ListItemText primary="Hemisyndrome cerebelleux : atteinte du pedoncule cerebelleux inferieur" /></ListItem>
          <ListItem><ListItemText primary="Atteinte du VIII : syndrome vestibulaire avec nystagmus rotatoire" /></ListItem>
          <ListItem><ListItemText primary="Atteinte des nerfs mixtes (IX et X) : troubles de phonation et de deglutition" /></ListItem>
          <ListItem><ListItemText primary="Atteinte du V : anesthesie de l'hemiface" /></ListItem>
        </List>
        <Typography variant="body1">Du cote oppose :</Typography>
        <List dense>
          <ListItem><ListItemText primary="Atteinte du faisceau spinothalamique se traduisant par une anesthesie thermoalgique de l'hemicorps epargnant la face" /></ListItem>
        </List>

        <FigurePlaceholder number="17" caption="Lesion de la partie laterale retro-olivaire du bulbe responsable du syndrome de Wallenberg" />

        <Typography variant="body1" component="div" sx={{ mt: 2, fontWeight: 600 }}>
          Syndrome de Millard-Gubler (protuberance inferieure) :
        </Typography>
        <List dense>
          <ListItem><ListItemText primary="Du cote de la lesion : Paralysie faciale peripherique" /></ListItem>
          <ListItem><ListItemText primary="Du cote oppose : Hemiplegie respectant la face" /></ListItem>
        </List>

        <FigurePlaceholder number="18" caption="Lesion protuberantielle inferieure (syndrome de Millard-Gubler)" />

        <Typography variant="body1" component="div" sx={{ mt: 2, fontWeight: 600 }}>
          Syndrome de Weber (pedoncules cerebraux) :
        </Typography>
        <List dense>
          <ListItem><ListItemText primary="Du cote de la lesion : Paralysie complete du III" /></ListItem>
          <ListItem><ListItemText primary="Du cote oppose : Hemiplegie + paralysie faciale centrale" /></ListItem>
        </List>

        <FigurePlaceholder number="19" caption="Lesion pedonculaire responsable du syndrome de Weber" />

        <Typography variant="body1" component="div" sx={{ mt: 2, fontWeight: 600 }}>
          Infarctus cerebelleux :
        </Typography>
        <Typography variant="body1" paragraph>
          Ils se revelent souvent par un trouble de l&apos;equilibre, vertige et vomissements avec a l&apos;examen un syndrome cerebelleux statique et/ou un hemisyndrome cerebelleux cinetique homolateral a la lesion. En cas d&apos;infarctus cerebelleux de grande taille, il peut exister un risque vital par compression du tronc cerebral ou hydrocephalie aigue.
        </Typography>

        <Typography variant="body1" component="div" sx={{ mt: 3, fontWeight: 600 }}>
          c. Petits infarctus profonds, ou &quot;lacunes&quot;
        </Typography>
        <Typography variant="body1" paragraph>
          Par definition, une lacune est definie par une taille qui ne depasse pas 20 mm de grand axe sur les coupes axiales en sequence ponderee diffusion et FLAIR sur l&apos;IRM cerebrale. Elle represente generalement le territoire infarci secondaire a l&apos;occlusion d&apos;une arteriole perforante par lipohyalinose.
        </Typography>
        <Typography variant="body1" paragraph>
          Divers tableaux cliniques peuvent reveler ces infarctus. Les plus frequents sont :
        </Typography>
        <List dense>
          <ListItem><ListItemText primary="Hemiplegie motrice pure" /></ListItem>
          <ListItem><ListItemText primary="Hemianesthesie pure d'un hemicorps ou a predominance cheiro-orale" /></ListItem>
          <ListItem><ListItemText primary="Hemiparesie + hemihypoesthesie" /></ListItem>
          <ListItem><ListItemText primary="Dysarthrie + main malhabile" /></ListItem>
          <ListItem><ListItemText primary="Hemiparesie + hemi-ataxie" /></ListItem>
        </List>
        </ContentSection>

        <ContentSection id="ait" title="2. Accident ischemique transitoire (AIT)" level={2} showDivider={false}>
          <Typography variant="body1" component="div" sx={{ fontWeight: 600 }}>
            a. Definition
          </Typography>
        <Typography variant="body1" paragraph>
          L&apos;AIT est un episode bref (typiquement de moins d&apos;une heure) de deficit neurologique du a une ischemie focale cerebrale ou retinienne, sans lesion cerebrale identifiable en imagerie cerebrale.
        </Typography>

        <Typography variant="body1" component="div" sx={{ fontWeight: 600, mt: 2 }}>
          b. Diagnostic de l&apos;AIT
        </Typography>
        <Typography variant="body1" paragraph>
          Il est difficile, du fait de la brievete du phenomene, et repose d&apos;abord sur la qualite de l&apos;interrogatoire. On distingue AIT probable et AIT possible.
        </Typography>

        <Typography variant="body1" component="div" sx={{ fontWeight: 600 }}>
          AIT probable :
        </Typography>
        <Typography variant="body1" paragraph>
          Symptomes evocateurs d&apos;un AIT carotidien : Cecite monoculaire, Troubles du langage (aphasie), Troubles moteurs et/ou sensitifs unilateraux touchant la face et/ou les membres.
        </Typography>
        <Typography variant="body1" paragraph>
          Symptomes evocateurs d&apos;un AIT vertebrobasilaire : Troubles moteurs et/ou sensitifs bilateraux ou a bascule, Perte de vision dans un hemichamp visuel homonyme.
        </Typography>

        <Typography variant="body1" component="div" sx={{ fontWeight: 600, mt: 2 }}>
          c. AIT : situation d&apos;urgence
        </Typography>
        <Typography variant="body1" paragraph>
          L&apos;AIT est un &quot;syndrome de menace cerebrale&quot; car : 30% des infarctus cerebraux sont precedes d&apos;AIT ; En l&apos;absence d&apos;institution d&apos;un traitement specifique, 10% des patients victimes d&apos;un AIT vont presenter un infarctus cerebral constitue dans le mois qui suit.
        </Typography>
        </ContentSection>
      </ContentSection>

      {/* OBJECTIF 8 */}
      <ContentSection id="obj8-etiologies-ischemique" title="Objectif 8 : Identifier les etiologies de l'accident vasculaire cerebral ischemique selon l'age" level={1}>
        <ContentSection id="diagnostic-etiologique-isch" title="A. Diagnostic etiologique" level={2} showDivider={false}>
          <Typography variant="body1" paragraph>
            L&apos;orientation initiale depend de l&apos;interrogatoire, la clinique et l&apos;imagerie.
          </Typography>
          <Typography variant="body1" component="div" sx={{ fontWeight: 600 }}>
            Examens complementaires a realiser a l&apos;admission systematiquement :
          </Typography>
          <List dense>
            <ListItem><ListItemText primary="Bilan biologique : NFS-plaquettes, TP-TCA, ionogramme sanguin, bilan renal, CRP, glycemie et bilan lipidique" /></ListItem>
            <ListItem><ListItemText primary="ECG (recherche de trouble du rythme)" /></ListItem>
            <ListItem><ListItemText primary="Holter-ECG de 24 h si ECG normal" /></ListItem>
            <ListItem><ListItemText primary="Echo-doppler des troncs supra-aortiques (TSA)" /></ListItem>
          </List>
        </ContentSection>

        <ContentSection id="etiologies-isch" title="B. Etiologies" level={2} showDivider={false}>
        <Typography variant="body1" paragraph>
          Les causes sont multiples. Plusieurs causes peuvent etre presentes en meme temps chez un meme patient. Dans 25% des cas environ, l&apos;infarctus cerebral reste d&apos;origine indeterminee.
        </Typography>

        <Typography variant="body1" component="div" sx={{ fontWeight: 600, mt: 2 }}>
          1. Macroangiopathies
        </Typography>
        <Typography variant="body1" component="div" sx={{ fontWeight: 600, mt: 1 }}>
          a. Atherosclerose :
        </Typography>
        <List dense>
          <ListItem><ListItemText primary="L'etiologie la plus frequente de l'AVCI" /></ListItem>
          <ListItem><ListItemText primary="Diagnostic : presence d'une stenose > 50% d'une artere en amont de l'infarctus cerebral" /></ListItem>
          <ListItem><ListItemText primary="Mecanismes : Thromboembolique, Thrombotique, Hemodynamique (rare)" /></ListItem>
        </List>

        <FigurePlaceholder number="20" caption="Exploration des troncs supra-aortiques. A. Stenose carotidienne atheromateuse en angioscanner. B. Hematome parietal de dissection carotidienne bilaterale (IRM). C. Stenose carotidienne atheromateuse en arteriographie. D. Stenose de l'artere sylvienne gauche en angio-IRM." />

        <Typography variant="body1" component="div" sx={{ fontWeight: 600, mt: 2 }}>
          b. Dissections des arteres cervicoencephaliques :
        </Typography>
        <List dense>
          <ListItem><ListItemText primary="Cause la plus frequente des infarctus cerebraux du sujet jeune" /></ListItem>
          <ListItem><ListItemText primary="La dissection correspond au developpement d'un hematome dans la paroi de l'artere" /></ListItem>
          <ListItem><ListItemText primary="Origine : Post-traumatique ou spontanee" /></ListItem>
        </List>

        <Typography variant="body1" component="div" sx={{ fontWeight: 600, mt: 2 }}>
          2. Microangiopathies
        </Typography>
        <Typography variant="body1" paragraph>
          <strong>Infarctus dits &quot;lacunaires&quot; :</strong> Petit infarctus profond de moins de 20 mm de diametre. Ils sont lies a l&apos;occlusion d&apos;une arteriole profonde sur arteriopathie locale, la lipohyalinose, dont le principal facteur de risque est l&apos;HTA et le diabete.
        </Typography>

        <Typography variant="body1" component="div" sx={{ fontWeight: 600, mt: 2 }}>
          3. Cardiopathies emboligenes
        </Typography>
        <Typography variant="body1" paragraph>
          La fibrillation atriale est la plus frequente des cardiopathies emboligenes.
        </Typography>

        <ContentTable
          title="Tableau I : Principales cardiopathies emboligenes"
          headers={["Cardiopathies a risque embolique eleve", "Cardiopathies a risque modere ou mal determine"]}
          rows={[
            ["Fibrillation atriale", "Foramen ovale permeable"],
            ["Thrombus de l'oreillette ou du ventricule gauche", "Anevrisme du septum interauriculaire"],
            ["Prothese valvulaire mecanique", "Prothese valvulaire biologique"],
            ["Retrecissement mitral rhumatismale", "Retrecissement aortique calcifie"],
            ["Endocardite infectieuse", "Calcifications annulaires mitrales"],
            ["Infarctus du myocarde recent (< 4 semaines)", "Prolapsus valvulaire mitrale"],
            ["Myxome de l'OG", "Akinesie segmentaire du VG"],
          ]}
        />
        </ContentSection>

        <ContentSection id="etiologies-age-isch" title="C. Etiologies des AVC selon l'age" level={2} showDivider={false}>
          <ContentTable
            title="Tableau II : Principales etiologies des AVC ischemiques selon l'age"
            headers={["Sujet jeune", "Sujet age"]}
            rows={[
              ["Dissection des arteres cervicales", "Atherosclerose"],
              ["Cardiopathies emboligenes", "Cardiopathies emboligenes"],
              ["Atherosclerose", "Lacunes"],
              ["Anomalies de l'hemostase", ""],
              ["Angeites cerebrales (inflammatoires ou infectieuses)", ""],
            ]}
          />
        </ContentSection>
      </ContentSection>

      {/* OBJECTIF 9 */}
      <ContentSection id="obj9-pec-aigue-ischemique" title="Objectif 9 : Planifier la prise en charge therapeutique a la phase aigue de l'accident vasculaire cerebral ischemique" level={1}>
        <Typography variant="body1" paragraph>
          L&apos;AVC justifie une hospitalisation en urgence en unite neurovasculaire pour : Confirmation diagnostique par imagerie cerebrale ; Prise en charge therapeutique ; Bilan etiologique.
        </Typography>
        <Typography variant="body1" paragraph sx={{ fontWeight: 600 }}>
          Le pronostic immediat (vital) et ulterieur (fonctionnel) depend de la rapidite et de la qualite de cette prise en charge.
        </Typography>

        <ContentSection id="imagerie-cerebrale" title="A. Imagerie cerebrale" level={2} showDivider={false}>
          <Typography variant="body1" paragraph>
            Un scanner doit etre realise (examen de premiere intention). L&apos;IRM est l&apos;examen de reference pour confirmer le diagnostic d&apos;AVC si elle est disponible.
          </Typography>

          <Typography variant="body1" component="div" sx={{ fontWeight: 600 }}>
            1. Scanner cerebral sans injection
          </Typography>
          <Typography variant="body1" paragraph>
            Dans les premieres heures, en cas d&apos;infarctus cerebral : souvent normal. Signes precoces possibles : Hyperdensite arterielle, Effacement des sillons corticaux, Dedifferenciation substance blanche/substance grise.
          </Typography>

          <FigurePlaceholder number="21" caption="Signes precoces d'ischemie cerebrale en scanner sans injection (infarctus cerebral sylvien droit)" />

          <Typography variant="body1" component="div" sx={{ fontWeight: 600, mt: 2 }}>
            2. IRM cerebrale
          </Typography>
          <Typography variant="body1" paragraph>
            Sa sensibilite est nettement superieure a celle du scanner. Le protocole d&apos;urgence comporte quatre sequences :
          </Typography>
          <List dense>
            <ListItem><ListItemText primary="Diffusion (DWI) : visualise l'infarctus cerebral de maniere tres precoce (quelques minutes)" /></ListItem>
            <ListItem><ListItemText primary="T2/FLAIR : visualise l'infarctus cerebral recent au bout de 4h30" /></ListItem>
            <ListItem><ListItemText primary="T2* (ou echo de gradient) : visualise toute lesion hemorragique intraparenchymateuse" /></ListItem>
            <ListItem><ListItemText primary="Angio-IRM (ARM ; 3DTOF) : pour l'etude des branches du polygone de Willis" /></ListItem>
          </List>

          <FigurePlaceholder number="22" caption="Signes precoces d'ischemie cerebrale en IRM (infarctus cerebral sylvien gauche a la phase precoce)" />
        </ContentSection>

        <ContentSection id="unv" title="B. Unites neurovasculaires (UNV)" level={2} showDivider={false}>
          <Typography variant="body1" paragraph>
            L&apos;hospitalisation idealement en UNV reduit la morbi-mortalite post-AVC. Elle est justifiee pour les infarctus cerebraux et les hemorragies intraparenchymateuses, quels que soient l&apos;age et le sexe des patients, quelle que soit la severite clinique.
          </Typography>
        </ContentSection>

        <ContentSection id="pec-therapeutique-initiale" title="C. Prise en charge therapeutique initiale" level={2} showDivider={false}>
        <Typography variant="body1" component="div" sx={{ fontWeight: 600 }}>
          1. Mesures generales
        </Typography>
        <List dense>
          <ListItem><ListItemText primary="Positionnement du patient : Alitement avec tete a plat, prevention des attitudes vicieuses" /></ListItem>
          <ListItem><ListItemText primary="Surveillance neurologique (score NIHSS)" /></ListItem>
          <ListItem><ListItemText primary="Deglutition : troubles a rechercher systematiquement" /></ListItem>
          <ListItem><ListItemText primary="Pression arterielle : respect de la poussee tensionnelle sauf si PA > 220/120 mmHg ou > 185/110 mmHg avant thrombolyse" /></ListItem>
          <ListItem><ListItemText primary="Temperature : lutte contre l'hyperthermie (paracetamol si > 37,5°C)" /></ListItem>
          <ListItem><ListItemText primary="Glycemie : objectifs 1,4-1,8 g/L" /></ListItem>
          <ListItem><ListItemText primary="Kinesitherapie motrice precoce" /></ListItem>
        </List>

        <Typography variant="body1" component="div" sx={{ fontWeight: 600, mt: 2 }}>
          2. Thrombolyse
        </Typography>
        <Typography variant="body1" paragraph>
          La thrombolyse par le rt-PA (recombinant tissue-plasminogen activator) par voie IV est benefique lorsqu&apos;elle est appliquee dans les 4 heures et demie qui suivent l&apos;installation des premiers signes d&apos;infarctus cerebral.
        </Typography>
        <Typography variant="body1" paragraph>
          <strong>Objectifs :</strong> Lyse du caillot, Restauration du debit sanguin cerebral, Empecher la constitution de lesions cerebrales irreversibles.
        </Typography>
        <Typography variant="body1" paragraph>
          <strong>Dose :</strong> 0,9 mg/kg (maximum : 90 mg) : 10% en bolus et 90% a la pousse seringue electrique sur une heure.
        </Typography>

        <Typography variant="body1" component="div" sx={{ fontWeight: 600, mt: 2 }}>
          3. Thrombectomie mecanique
        </Typography>
        <Typography variant="body1" paragraph>
          La thrombectomie mecanique par voie endovasculaire consiste a extraire le thrombus intra-arteriel par un stent non implantable dit &quot;retriever&quot; et/ou par une thromboaspiration. Elle est proposee aux patients presentant une occlusion proximale d&apos;une artere intracranienne.
        </Typography>

        <Typography variant="body1" component="div" sx={{ fontWeight: 600, mt: 2 }}>
          4. Traitements antithrombotiques
        </Typography>
        <Typography variant="body1" paragraph>
          <strong>Traitement antiagregant plaquettaire :</strong> Prescrit des l&apos;arrivee ou apres un delai de 24 heures en cas de thrombolyse. Aspirine entre 50 et 325 mg par jour, ou Clopidogrel 75 mg/j.
        </Typography>

        <FigurePlaceholder number="23" caption="Infarctus sylvien malin apres craniectomie de decompression (scanner sans injection)" />
        </ContentSection>
      </ContentSection>

      {/* OBJECTIF 10 */}
      <ContentSection id="obj10-prevention-ischemique" title="Objectif 10 : Planifier la prise en charge au long cours et les mesures preventives des accidents vasculaires cerebraux ischemiques" level={1}>
        <ContentSection id="prevention-primaire-isch" title="A. Prevention primaire des infarctus cerebraux" level={2} showDivider={false}>
          <Typography variant="body1" paragraph>
            Elle repose sur la prise en charge des facteurs de risque vasculaire. Il n&apos;y a pas d&apos;interet a la prise d&apos;aspirine au long cours en l&apos;absence de manifestation d&apos;AIT ou d&apos;infarctus cerebral.
          </Typography>
          <Typography variant="body1" paragraph>
            L&apos;administration d&apos;un traitement anticoagulant en prevention primaire devant une fibrillation atriale apporte un benefice demontre pour un score CHADS2-VASc &gt; 1.
          </Typography>
        </ContentSection>

        <ContentSection id="prevention-secondaire-isch" title="B. Prevention secondaire des infarctus cerebraux" level={2} showDivider={false}>
        <Typography variant="body1" paragraph>
          La prevention secondaire depend de la cause de l&apos;infarctus cerebral.
        </Typography>

        <Typography variant="body1" component="div" sx={{ fontWeight: 600, mt: 2 }}>
          1. Atherosclerose
        </Typography>
        <List dense>
          <ListItem><ListItemText primary="Prise en charge des facteurs de risque vasculaire : Antihypertenseurs (objectif PA < 140/90 mmHg), Statines (objectif LDL-cholesterol < 0,7 g/l), Antidiabetiques" /></ListItem>
          <ListItem><ListItemText primary="Traitement antiagregant plaquettaire (reduit le risque de recidive de 20%)" /></ListItem>
          <ListItem><ListItemText primary="Prise en charge chirurgicale des stenoses carotidiennes symptomatiques serrees (> 70%)" /></ListItem>
        </List>

        <Typography variant="body1" component="div" sx={{ fontWeight: 600, mt: 2 }}>
          2. Infarctus profonds (ou &quot;lacunes&quot;)
        </Typography>
        <Typography variant="body1" paragraph>
          La prevention repose sur le traitement des facteurs de risque vasculaire (HTA++, Diabete) et traitement antiagregant plaquettaire en monotherapie.
        </Typography>

        <Typography variant="body1" component="div" sx={{ fontWeight: 600, mt: 2 }}>
          3. Cardiopathies emboligenes
        </Typography>
        <Typography variant="body1" paragraph>
          En cas de fibrillation atriale, les anticoagulants oraux (AVK ou anticoagulants directs) constituent le traitement de reference. Les AVK reduisent de 70% le risque de recidive ; l&apos;INR cible se situe entre 2 et 3.
        </Typography>
        </ContentSection>

        <ContentSection id="suivi-patient-isch" title="C. Suivi du patient" level={2} showDivider={false}>
          <Typography variant="body1" paragraph>
            Les objectifs du suivi post-AVC sont : Evaluer les sequelles et complications neurologiques, Confirmer le diagnostic etiologique, S&apos;assurer de la prescription, tolerance et efficacite du traitement de prevention secondaire, Evaluer le retentissement des facteurs de risque vasculaire sur les differents organes cibles.
          </Typography>
          <Typography variant="body1" paragraph>
            Le suivi se fait a un mois puis 3, 6 et 12 mois apres l&apos;evenement initial.
          </Typography>
        </ContentSection>
      </ContentSection>
    </Box>
  );
}
