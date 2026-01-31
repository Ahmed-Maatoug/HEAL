'use client'

import { Box, Typography, Alert, Card, CardContent } from '@mui/material'
import { Construction as ConstructionIcon } from '@mui/icons-material'

export default function QuestionBanksPage() {
    return (
        <Box>
            <Typography variant="h4" fontWeight="bold" mb={3}>
                Question Banks
            </Typography>
            <Card>
                <CardContent>
                    <Box display="flex" flexDirection="column" alignItems="center" py={6}>
                        <ConstructionIcon sx={{ fontSize: 64, color: 'grey.400', mb: 2 }} />
                        <Typography variant="h6" color="text.secondary" mb={1}>
                            Coming Soon
                        </Typography>
                        <Typography color="text.secondary" textAlign="center">
                            This page will allow you to manage Question Banks for organized exam content.
                        </Typography>
                    </Box>
                </CardContent>
            </Card>
        </Box>
    )
}
