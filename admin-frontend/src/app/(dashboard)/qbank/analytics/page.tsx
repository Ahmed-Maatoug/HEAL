'use client'

import { Box, Typography, Alert, Card, CardContent } from '@mui/material'
import { Construction as ConstructionIcon } from '@mui/icons-material'

export default function QBankAnalyticsPage() {
    return (
        <Box>
            <Typography variant="h4" fontWeight="bold" mb={3}>
                QBank Analytics
            </Typography>
            <Card>
                <CardContent>
                    <Box display="flex" flexDirection="column" alignItems="center" py={6}>
                        <ConstructionIcon sx={{ fontSize: 64, color: 'grey.400', mb: 2 }} />
                        <Typography variant="h6" color="text.secondary" mb={1}>
                            Coming Soon
                        </Typography>
                        <Typography color="text.secondary" textAlign="center">
                            This page will show analytics and performance data for QBank questions.
                        </Typography>
                    </Box>
                </CardContent>
            </Card>
        </Box>
    )
}
