"use client";

import {
  Box,
  Container,
  Typography,
  Paper,
  Divider,
  Button,
  Link as MuiLink,
} from "@mui/material";
import Link from "next/link";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

export default function TermsOfUsePage() {
  const lastUpdated = "January 12, 2026";

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "background.default",
        py: { xs: 4, md: 6 },
      }}
    >
      <Container maxWidth="md">
        <Button
          component={Link}
          href="/"
          startIcon={<ArrowBackIcon />}
          sx={{ mb: 3 }}
        >
          Back to Home
        </Button>

        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, md: 5 },
            borderRadius: 3,
            bgcolor: "background.paper",
          }}
        >
          <Typography
            variant="h3"
            component="h1"
            fontWeight={700}
            gutterBottom
            color="primary.main"
          >
            Terms of Use
          </Typography>

          <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
            Last updated: {lastUpdated}
          </Typography>

          <Divider sx={{ mb: 4 }} />

          {/* Introduction */}
          <Section title="1. Introduction">
            <Typography paragraph>
              Welcome to Heal (&quot;Platform&quot;, &quot;Application&quot;,
              &quot;we&quot;, &quot;us&quot;, or &quot;our&quot;). These Terms
              of Use (&quot;Terms&quot;) govern your access to and use of the
              Heal medical education platform, including all content, features,
              and services offered through our website and mobile applications.
            </Typography>
            <Typography paragraph>
              Heal is developed and operated by{" "}
              <MuiLink
                href="https://neurovers.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                NeuroVers
              </MuiLink>
              , a technology company based in Sousse, Tunisia.
            </Typography>
            <Typography paragraph>
              By accessing or using Heal, you acknowledge that you have read,
              understood, and agree to be bound by these Terms. If you do not
              agree to these Terms, you must not access or use the Platform.
            </Typography>
          </Section>

          {/* Intellectual Property */}
          <Section title="2. Intellectual Property Rights">
            <Typography
              variant="h6"
              fontWeight={600}
              sx={{ mb: 1, color: "error.main" }}
            >
              IMPORTANT NOTICE
            </Typography>
            <Typography paragraph>
              All content available on Heal, including but not limited to:
            </Typography>
            <Box component="ul" sx={{ pl: 3, mb: 2 }}>
              <li>
                <Typography>
                  Multiple Choice Questions (QCMs) and their explanations
                </Typography>
              </li>
              <li>
                <Typography>
                  Educational series, courses, and lesson materials
                </Typography>
              </li>
              <li>
                <Typography>Certification content and examinations</Typography>
              </li>
              <li>
                <Typography>Flashcards and study materials</Typography>
              </li>
              <li>
                <Typography>
                  Software code, algorithms, and technical implementations
                </Typography>
              </li>
              <li>
                <Typography>
                  User interface design, graphics, and visual elements
                </Typography>
              </li>
              <li>
                <Typography>Database structures and compiled data</Typography>
              </li>
            </Box>
            <Typography paragraph>
              is the exclusive intellectual property of Heal and NeuroVers, or
              its licensors, and is protected by Tunisian and international
              copyright, trademark, patent, and other intellectual property
              laws.
            </Typography>
            <Typography paragraph fontWeight={600}>
              You are strictly prohibited from:
            </Typography>
            <Box component="ul" sx={{ pl: 3, mb: 2 }}>
              <li>
                <Typography>
                  Copying, reproducing, or duplicating any content from the
                  Platform
                </Typography>
              </li>
              <li>
                <Typography>
                  Taking screenshots, screen recordings, or any form of capture
                  for distribution or commercial purposes
                </Typography>
              </li>
              <li>
                <Typography>
                  Using automated tools, bots, scrapers, or crawlers to extract
                  content
                </Typography>
              </li>
              <li>
                <Typography>
                  Reverse engineering, decompiling, or disassembling any part of
                  the Platform
                </Typography>
              </li>
              <li>
                <Typography>
                  Creating derivative works based on our content
                </Typography>
              </li>
              <li>
                <Typography>
                  Sharing, distributing, or selling any Platform content to
                  third parties
                </Typography>
              </li>
              <li>
                <Typography>
                  Using content for any commercial purpose without express
                  written authorization
                </Typography>
              </li>
            </Box>
          </Section>

          {/* Trademark Warning */}
          <Section title="3. Trademark Notice">
            <Paper
              sx={{
                p: 3,
                bgcolor: "warning.main",
                color: "warning.contrastText",
                borderRadius: 2,
                mb: 2,
              }}
            >
              <Typography fontWeight={700}>
                Heal is a registered trademark in Tunisia. The Heal name, logo,
                and all associated branding elements are proprietary assets of
                NeuroVers. Any unauthorized use of the brand, logo, or assets is
                strictly prohibited and will result in legal action under
                applicable Tunisian and international intellectual property
                laws.
              </Typography>
            </Paper>
            <Typography paragraph>
              All other trademarks, service marks, and trade names referenced on
              the Platform are the property of their respective owners.
            </Typography>
          </Section>

          {/* User Accounts */}
          <Section title="4. User Accounts and Responsibilities">
            <Typography paragraph>
              To access certain features of the Platform, you must create an
              account. When creating an account, you agree to:
            </Typography>
            <Box component="ul" sx={{ pl: 3, mb: 2 }}>
              <li>
                <Typography>
                  Provide accurate, current, and complete information
                </Typography>
              </li>
              <li>
                <Typography>
                  Maintain and promptly update your account information
                </Typography>
              </li>
              <li>
                <Typography>
                  Maintain the security and confidentiality of your login
                  credentials
                </Typography>
              </li>
              <li>
                <Typography>
                  Not share your account credentials with any third party
                </Typography>
              </li>
              <li>
                <Typography>
                  Accept responsibility for all activities that occur under your
                  account
                </Typography>
              </li>
              <li>
                <Typography>
                  Immediately notify us of any unauthorized access or use of
                  your account
                </Typography>
              </li>
            </Box>
            <Typography paragraph fontWeight={600} color="error.main">
              Account sharing is strictly prohibited. Each subscription is valid
              for a single user only. We reserve the right to terminate accounts
              found to be shared or used by multiple individuals.
            </Typography>
          </Section>

          {/* Acceptable Use */}
          <Section title="5. Acceptable Use Policy">
            <Typography paragraph>
              You agree to use the Platform only for lawful purposes and in
              accordance with these Terms. You agree not to:
            </Typography>
            <Box component="ul" sx={{ pl: 3, mb: 2 }}>
              <li>
                <Typography>
                  Violate any applicable laws or regulations
                </Typography>
              </li>
              <li>
                <Typography>
                  Interfere with or disrupt the Platform&apos;s operation
                </Typography>
              </li>
              <li>
                <Typography>
                  Attempt to gain unauthorized access to any part of the
                  Platform
                </Typography>
              </li>
              <li>
                <Typography>
                  Use the Platform to transmit malware or harmful code
                </Typography>
              </li>
              <li>
                <Typography>
                  Impersonate any person or entity, or misrepresent your
                  affiliation
                </Typography>
              </li>
              <li>
                <Typography>
                  Engage in any activity that could damage, disable, or impair
                  the Platform
                </Typography>
              </li>
            </Box>
          </Section>

          {/* Subscriptions and Payments */}
          <Section title="6. Subscriptions and Payments">
            <Typography paragraph>
              Heal offers both free and premium subscription plans. By
              subscribing to a paid plan, you agree to:
            </Typography>
            <Box component="ul" sx={{ pl: 3, mb: 2 }}>
              <li>
                <Typography>
                  Pay all applicable fees as described at the time of purchase
                </Typography>
              </li>
              <li>
                <Typography>
                  Provide valid and authorized payment information
                </Typography>
              </li>
              <li>
                <Typography>
                  Accept automatic renewal unless you cancel before the renewal
                  date
                </Typography>
              </li>
            </Box>
            <Typography paragraph>
              Refund policies are subject to applicable local laws and are
              detailed in our subscription terms at the time of purchase.
            </Typography>
          </Section>

          {/* Disclaimers */}
          <Section title="7. Disclaimers">
            <Typography paragraph>
              The Platform is provided &quot;as is&quot; and &quot;as
              available&quot; without warranties of any kind, either express or
              implied.
            </Typography>
            <Typography paragraph>
              <strong>Educational Content Disclaimer:</strong> The medical
              education content provided on Heal is for educational purposes
              only and should not be considered as medical advice, diagnosis, or
              treatment recommendations. Always consult qualified healthcare
              professionals for medical decisions.
            </Typography>
            <Typography paragraph>
              We do not guarantee that the Platform will be uninterrupted,
              error-free, or free of viruses or other harmful components.
            </Typography>
          </Section>

          {/* Limitation of Liability */}
          <Section title="8. Limitation of Liability">
            <Typography paragraph>
              To the maximum extent permitted by applicable law, NeuroVers and
              its affiliates, officers, directors, employees, and agents shall
              not be liable for any indirect, incidental, special,
              consequential, or punitive damages, including but not limited to
              loss of profits, data, or other intangible losses, resulting from
              your access to or use of the Platform.
            </Typography>
          </Section>

          {/* Termination */}
          <Section title="9. Termination">
            <Typography paragraph>
              We reserve the right to suspend or terminate your access to the
              Platform at any time, with or without cause, and with or without
              notice. Upon termination, your right to use the Platform will
              immediately cease.
            </Typography>
            <Typography paragraph>
              Reasons for termination may include, but are not limited to:
            </Typography>
            <Box component="ul" sx={{ pl: 3, mb: 2 }}>
              <li>
                <Typography>Violation of these Terms</Typography>
              </li>
              <li>
                <Typography>
                  Intellectual property infringement or content theft
                </Typography>
              </li>
              <li>
                <Typography>Account sharing or credential misuse</Typography>
              </li>
              <li>
                <Typography>Fraudulent or illegal activity</Typography>
              </li>
              <li>
                <Typography>Non-payment of subscription fees</Typography>
              </li>
            </Box>
          </Section>

          {/* Governing Law */}
          <Section title="10. Governing Law">
            <Typography paragraph>
              These Terms shall be governed by and construed in accordance with
              the laws of the Republic of Tunisia, without regard to its
              conflict of law provisions. Any disputes arising from these Terms
              or your use of the Platform shall be subject to the exclusive
              jurisdiction of the courts of Sousse, Tunisia.
            </Typography>
          </Section>

          {/* Changes to Terms */}
          <Section title="11. Changes to These Terms">
            <Typography paragraph>
              We reserve the right to modify these Terms at any time. We will
              notify users of any material changes by posting the updated Terms
              on the Platform with a new &quot;Last updated&quot; date. Your
              continued use of the Platform after such modifications constitutes
              your acceptance of the updated Terms.
            </Typography>
          </Section>

          {/* Contact */}
          <Section title="12. Contact Information">
            <Typography paragraph>
              If you have any questions about these Terms of Use, please contact
              us:
            </Typography>
            <Box sx={{ pl: 2 }}>
              <Typography>
                <strong>NeuroVers</strong>
              </Typography>
              <Typography>Sousse, Tunisia</Typography>
              <Typography>
                Email:{" "}
                <MuiLink href="mailto:contact@neurovers.com">
                  contact@neurovers.com
                </MuiLink>
              </Typography>
              <Typography>Phone: +216 23 045 642</Typography>
              <Typography>
                Website:{" "}
                <MuiLink
                  href="https://neurovers.com"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  https://neurovers.com
                </MuiLink>
              </Typography>
            </Box>
          </Section>

          <Divider sx={{ my: 4 }} />

          <Typography variant="body2" color="text.secondary" textAlign="center">
            By using Heal, you acknowledge that you have read and understood
            these Terms of Use and agree to be bound by them.
          </Typography>
        </Paper>
      </Container>
    </Box>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Box sx={{ mb: 4 }}>
      <Typography
        variant="h5"
        component="h2"
        fontWeight={600}
        gutterBottom
        sx={{ mb: 2 }}
      >
        {title}
      </Typography>
      {children}
    </Box>
  );
}
