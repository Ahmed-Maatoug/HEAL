"use client";

import { Box, Typography, List, ListItem, ListItemText } from "@mui/material";

export function ObjectifsContent() {
  return (
    <Box>
      <Typography variant="body1" paragraph>
        <strong>I. Accident Vasculaire Cerebral ischemique :</strong>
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
        <ListItem>
          <ListItemText primary="8. Identifier les etiologies de l'accident vasculaire cerebral ischemique selon l'age." />
        </ListItem>
        <ListItem>
          <ListItemText primary="9. Planifier la prise en charge therapeutique a la phase aigue de l'accident vasculaire cerebral ischemique." />
        </ListItem>
        <ListItem>
          <ListItemText primary="10. Planifier la prise en charge au long cours et les mesures preventives des accidents vasculaires cerebraux ischemiques." />
        </ListItem>
      </List>

      <Typography variant="body1" paragraph sx={{ mt: 3 }}>
        <strong>II. Accident Vasculaire Cerebral Hemorragique :</strong>
      </Typography>
      <List dense>
        <ListItem>
          <ListItemText primary="5. Citer les facteurs de risque d'un accident vasculaire cerebral hemorragique." />
        </ListItem>
        <ListItem>
          <ListItemText primary="6. Etablir le diagnostic topographique de l'accident vasculaire cerebral hemorragique a partir des donnees cliniques et radiologiques." />
        </ListItem>
        <ListItem>
          <ListItemText primary="8. Identifier les etiologies de l'accident vasculaire cerebral hemorragique selon l'age." />
        </ListItem>
        <ListItem>
          <ListItemText primary="9. Planifier la prise en charge therapeutique a la phase aigue de l'accident vasculaire cerebral hemorragique." />
        </ListItem>
        <ListItem>
          <ListItemText primary="10. Planifier la prise en charge au long cours et les mesures preventives des accidents vasculaires cerebraux hemorragiques." />
        </ListItem>
      </List>

      <Typography variant="body1" paragraph sx={{ mt: 3 }}>
        <strong>III. Thrombose veineuse cerebrale :</strong>
      </Typography>
      <List dense>
        <ListItem>
          <ListItemText primary="1. Decrire la vascularisation veineuse de l'encephale." />
        </ListItem>
        <ListItem>
          <ListItemText primary="7. Etablir le diagnostic topographique de la thrombose veineuse cerebrale a partir des donnees cliniques et radiologiques." />
        </ListItem>
      </List>
    </Box>
  );
}
