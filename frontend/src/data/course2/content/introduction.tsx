"use client";

import { Box, Typography, List, ListItem, ListItemText } from "@mui/material";

export function IntroductionContent() {
  return (
    <>
      <Typography variant="body1" paragraph>
        Les accidents vasculaires cerebraux (AVC) sont caracterises par la survenue brutale d&apos;un
        deficit neurologique focal. Les AVC sont tres frequents. Ils posent un probleme majeur
        de sante publique (1ere cause d&apos;handicap moteur acquis non traumatique chez les adultes,
        2eme cause de demence apres la maladie d&apos;Alzheimer et 3eme cause de mortalite apres
        l&apos;infarctus du myocarde et les cancers). Ils constituent une urgence diagnostique et
        therapeutique.
      </Typography>

      <Typography variant="body1" paragraph>
        Le terme d&apos;AVC regroupe l&apos;ensemble des pathologies vasculaires cerebrales d&apos;origine
        arterielle ou veineuse, a savoir :
      </Typography>

      <List dense>
        <ListItem>
          <ListItemText
            primary="Les ischemies cerebrales arterielles (80 %):"
            secondary={
              <Box component="span" sx={{ display: 'block', pl: 2 }}>
                - Transitoires : accidents ischemiques transitoires (AIT)<br />
                - Constituees : infarctus cerebraux
              </Box>
            }
          />
        </ListItem>
        <ListItem>
          <ListItemText primary="Les hemorragies cerebrales (ou intra parenchymateuses) (20 %)" />
        </ListItem>
        <ListItem>
          <ListItemText primary="Les thromboses veineuses cerebrales (rares)" />
        </ListItem>
      </List>

      <Typography variant="body1" paragraph sx={{ mt: 2 }}>
        Environ un quart des hemorragies cerebrales (5 % de tous les AVC) correspondent a une
        hemorragie meningee ou sous-arachnoidienne, dont la prise en charge est totalement
        differente.
      </Typography>
    </>
  );
}
