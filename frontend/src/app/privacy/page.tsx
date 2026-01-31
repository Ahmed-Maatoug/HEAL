"use client";

import {
  Box,
  Container,
  Typography,
  Paper,
  Divider,
  Button,
  Link as MuiLink,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
} from "@mui/material";
import Link from "next/link";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

export default function PrivacyPolicyPage() {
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
            Privacy Policy
          </Typography>

          <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
            Last updated: {lastUpdated}
          </Typography>

          <Divider sx={{ mb: 4 }} />

          {/* Introduction */}
          <Section title="1. Introduction">
            <Typography paragraph>
              This Privacy Policy describes how Heal, developed and operated by{" "}
              <MuiLink
                href="https://neurovers.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                NeuroVers
              </MuiLink>{" "}
              (&quot;Company&quot;, &quot;we&quot;, &quot;us&quot;, or
              &quot;our&quot;), collects, uses, stores, and protects your
              personal information when you use our medical education platform
              (&quot;Services&quot;).
            </Typography>
            <Typography paragraph>
              We are committed to protecting your privacy and ensuring
              transparency about our data practices. This policy applies to all
              users of our website, mobile applications, and related services.
            </Typography>
            <Typography paragraph>
              <strong>Questions or concerns?</strong> If you have any questions
              about this Privacy Policy or our data practices, please contact us
              at{" "}
              <MuiLink href="mailto:contact@neurovers.com">
                contact@neurovers.com
              </MuiLink>
              .
            </Typography>
          </Section>

          {/* Summary of Key Points */}
          <Section title="2. Summary of Key Points">
            <Alert severity="info" sx={{ mb: 3 }}>
              <Typography variant="body2">
                This summary provides key points from our Privacy Policy. You
                can find more details about each topic in the sections below.
              </Typography>
            </Alert>
            <Box component="ul" sx={{ pl: 3 }}>
              <li>
                <Typography paragraph>
                  <strong>What personal information do we collect?</strong> We
                  collect basic account information (name, email, profile
                  picture) and academic progress data.
                </Typography>
              </li>
              <li>
                <Typography paragraph>
                  <strong>Do we process sensitive personal information?</strong>{" "}
                  No, we do not process sensitive personal information.
                </Typography>
              </li>
              <li>
                <Typography paragraph>
                  <strong>Do we receive information from third parties?</strong>{" "}
                  We may receive basic profile information when you sign in
                  using social login providers (Facebook, Google).
                </Typography>
              </li>
              <li>
                <Typography paragraph>
                  <strong>Do we sell your data?</strong> No. We do not sell your
                  personal data to third parties.
                </Typography>
              </li>
              <li>
                <Typography paragraph>
                  <strong>How can you delete your data?</strong> You can request
                  complete account and data deletion through your account
                  settings or by contacting us directly.
                </Typography>
              </li>
            </Box>
          </Section>

          {/* Information We Collect */}
          <Section title="3. Information We Collect">
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              3.1 Information You Provide Directly
            </Typography>
            <Typography paragraph>
              When you create an account or use our Services, you may provide us
              with the following information:
            </Typography>

            <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>
                      <strong>Data Type</strong>
                    </TableCell>
                    <TableCell>
                      <strong>Description</strong>
                    </TableCell>
                    <TableCell>
                      <strong>Purpose</strong>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>Your first and last name</TableCell>
                    <TableCell>
                      Account identification and personalization
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Email Address</TableCell>
                    <TableCell>Your email address</TableCell>
                    <TableCell>
                      Account authentication, notifications, support
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Profile Picture</TableCell>
                    <TableCell>Your profile image</TableCell>
                    <TableCell>Account personalization</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Password</TableCell>
                    <TableCell>Encrypted account password</TableCell>
                    <TableCell>Account security and authentication</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>

            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              3.2 Academic and Usage Data
            </Typography>
            <Typography paragraph>
              To provide our educational services, we collect and store:
            </Typography>
            <Box component="ul" sx={{ pl: 3, mb: 3 }}>
              <li>
                <Typography>
                  Exam and quiz results, scores, and submission history
                </Typography>
              </li>
              <li>
                <Typography>Course progress and completion status</Typography>
              </li>
              <li>
                <Typography>
                  Flashcard study progress and performance metrics
                </Typography>
              </li>
              <li>
                <Typography>Learning analytics and study patterns</Typography>
              </li>
              <li>
                <Typography>Bookmarks and saved content preferences</Typography>
              </li>
            </Box>

            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              3.3 Information from Social Login Providers
            </Typography>
            <Typography paragraph>
              When you choose to register or log in using a social media account
              (such as Facebook or Google), we receive certain profile
              information from these providers. This typically includes:
            </Typography>
            <Box component="ul" sx={{ pl: 3, mb: 2 }}>
              <li>
                <Typography>Your name</Typography>
              </li>
              <li>
                <Typography>Email address</Typography>
              </li>
              <li>
                <Typography>Profile picture</Typography>
              </li>
              <li>
                <Typography>Unique identifier from the provider</Typography>
              </li>
            </Box>
            <Typography paragraph>
              We only request the minimum information necessary for account
              creation. We do not access your friends list, posts, or other
              social media content.
            </Typography>
          </Section>

          {/* How We Use Your Information */}
          <Section title="4. How We Use Your Information">
            <Typography paragraph>
              We process your personal information for the following purposes:
            </Typography>
            <Box component="ul" sx={{ pl: 3 }}>
              <li>
                <Typography paragraph>
                  <strong>Account Management:</strong> To create and manage your
                  user account, authenticate your identity, and maintain account
                  security.
                </Typography>
              </li>
              <li>
                <Typography paragraph>
                  <strong>Service Delivery:</strong> To provide you with access
                  to our educational content, track your progress, and
                  personalize your learning experience.
                </Typography>
              </li>
              <li>
                <Typography paragraph>
                  <strong>Communications:</strong> To send you important updates
                  about your account, respond to your inquiries, and provide
                  customer support.
                </Typography>
              </li>
              <li>
                <Typography paragraph>
                  <strong>Analytics and Improvement:</strong> To analyze usage
                  patterns and improve our Services, content, and user
                  experience.
                </Typography>
              </li>
              <li>
                <Typography paragraph>
                  <strong>Security:</strong> To detect, prevent, and address
                  technical issues, fraud, or security threats.
                </Typography>
              </li>
              <li>
                <Typography paragraph>
                  <strong>Legal Compliance:</strong> To comply with applicable
                  laws, regulations, and legal processes.
                </Typography>
              </li>
            </Box>
          </Section>

          {/* Data Security */}
          <Section title="5. Data Security">
            <Typography paragraph>
              We take the security of your personal information seriously and
              implement robust measures to protect it:
            </Typography>
            <Box component="ul" sx={{ pl: 3, mb: 3 }}>
              <li>
                <Typography>
                  <strong>Encryption:</strong> All data is encrypted in transit
                  using TLS/SSL protocols and at rest using enterprise-grade
                  AES-256 encryption.
                </Typography>
              </li>
              <li>
                <Typography>
                  <strong>Secure Infrastructure:</strong> Our systems are hosted
                  on secure, enterprise-grade cloud infrastructure with multiple
                  layers of protection.
                </Typography>
              </li>
              <li>
                <Typography>
                  <strong>Access Controls:</strong> We implement strict access
                  controls and authentication mechanisms to limit data access to
                  authorized personnel only.
                </Typography>
              </li>
              <li>
                <Typography>
                  <strong>Regular Audits:</strong> We conduct regular security
                  assessments and monitoring to identify and address potential
                  vulnerabilities.
                </Typography>
              </li>
              <li>
                <Typography>
                  <strong>Password Security:</strong> User passwords are hashed
                  using industry-standard algorithms and are never stored in
                  plain text.
                </Typography>
              </li>
            </Box>
            <Typography paragraph>
              While we strive to protect your personal information, no method of
              transmission over the Internet or electronic storage is 100%
              secure. We cannot guarantee absolute security, but we commit to
              promptly addressing any security incidents.
            </Typography>
          </Section>

          {/* Data Sharing */}
          <Section title="6. Data Sharing and Third Parties">
            <Alert severity="success" sx={{ mb: 3 }}>
              <Typography fontWeight={600}>
                We do not sell your personal data to third parties.
              </Typography>
            </Alert>
            <Typography paragraph>
              We may share your information only in the following limited
              circumstances:
            </Typography>
            <Box component="ul" sx={{ pl: 3 }}>
              <li>
                <Typography paragraph>
                  <strong>Service Providers:</strong> With trusted third-party
                  service providers who assist us in operating our Services
                  (e.g., hosting, analytics, payment processing), subject to
                  strict confidentiality agreements.
                </Typography>
              </li>
              <li>
                <Typography paragraph>
                  <strong>Legal Requirements:</strong> When required by law, or
                  in response to valid legal processes such as court orders or
                  government requests.
                </Typography>
              </li>
              <li>
                <Typography paragraph>
                  <strong>Business Transfers:</strong> In connection with a
                  merger, acquisition, or sale of assets, your information may
                  be transferred as part of that transaction.
                </Typography>
              </li>
              <li>
                <Typography paragraph>
                  <strong>With Your Consent:</strong> When you have given us
                  explicit consent to share your information for a specific
                  purpose.
                </Typography>
              </li>
            </Box>
          </Section>

          {/* Data Retention */}
          <Section title="7. Data Retention">
            <Typography paragraph>
              We retain your personal information for as long as your account is
              active or as needed to provide you with our Services.
              Specifically:
            </Typography>
            <Box component="ul" sx={{ pl: 3, mb: 2 }}>
              <li>
                <Typography>
                  <strong>Account Data:</strong> Retained for the duration of
                  your account and deleted within 30 days of account deletion.
                </Typography>
              </li>
              <li>
                <Typography>
                  <strong>Academic Progress:</strong> Retained while your
                  account is active; deleted upon account deletion.
                </Typography>
              </li>
              <li>
                <Typography>
                  <strong>Backup Data:</strong> May be retained in encrypted
                  backups for up to 90 days after deletion for disaster recovery
                  purposes.
                </Typography>
              </li>
            </Box>
            <Typography paragraph>
              We may retain certain information longer if required by law or for
              legitimate business purposes (e.g., fraud prevention, dispute
              resolution).
            </Typography>
          </Section>

          {/* Data Deletion Rights - CRITICAL FOR FACEBOOK COMPLIANCE */}
          <Section title="8. Data Deletion Rights">
            <Paper
              sx={{
                p: 3,
                bgcolor: "primary.main",
                color: "primary.contrastText",
                borderRadius: 2,
                mb: 3,
              }}
            >
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Your Right to Data Deletion
              </Typography>
              <Typography>
                You have the right to request complete deletion of your account
                and all associated personal data at any time. We are committed
                to honoring all data deletion requests promptly.
              </Typography>
            </Paper>

            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              How to Delete Your Data
            </Typography>
            <Typography paragraph>
              You may request complete account and data deletion through any of
              the following methods:
            </Typography>

            <Box sx={{ mb: 3 }}>
              <Typography fontWeight={600} gutterBottom>
                Option 1: Through the Application
              </Typography>
              <Box component="ol" sx={{ pl: 3 }}>
                <li>
                  <Typography>Log in to your Heal account</Typography>
                </li>
                <li>
                  <Typography>
                    Navigate to Settings &gt; Account &gt; Delete Account
                  </Typography>
                </li>
                <li>
                  <Typography>
                    Confirm your decision to permanently delete your account
                  </Typography>
                </li>
              </Box>
            </Box>

            <Box sx={{ mb: 3 }}>
              <Typography fontWeight={600} gutterBottom>
                Option 2: Contact Support
              </Typography>
              <Typography paragraph>
                Send a data deletion request to{" "}
                <MuiLink href="mailto:contact@neurovers.com">
                  contact@neurovers.com
                </MuiLink>{" "}
                with the subject line &quot;Data Deletion Request&quot;. Please
                include:
              </Typography>
              <Box component="ul" sx={{ pl: 3 }}>
                <li>
                  <Typography>
                    The email address associated with your account
                  </Typography>
                </li>
                <li>
                  <Typography>Your full name</Typography>
                </li>
                <li>
                  <Typography>
                    Confirmation that you wish to delete all your data
                  </Typography>
                </li>
              </Box>
            </Box>

            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              What Happens When You Delete Your Account
            </Typography>
            <Typography paragraph>
              Upon receiving your deletion request, we will:
            </Typography>
            <Box component="ul" sx={{ pl: 3, mb: 2 }}>
              <li>
                <Typography>
                  Permanently delete your account profile and credentials
                </Typography>
              </li>
              <li>
                <Typography>Delete all your academic progress data</Typography>
              </li>
              <li>
                <Typography>
                  Remove your data from all active systems within 30 days
                </Typography>
              </li>
              <li>
                <Typography>
                  Remove your data from backup systems within 90 days
                </Typography>
              </li>
              <li>
                <Typography>
                  Send you a confirmation email once deletion is complete
                </Typography>
              </li>
            </Box>
            <Typography paragraph color="text.secondary">
              <em>
                Note: Account deletion is permanent and cannot be undone. All
                your progress, certificates, and data will be irreversibly lost.
              </em>
            </Typography>
          </Section>

          {/* Your Privacy Rights */}
          <Section title="9. Your Privacy Rights">
            <Typography paragraph>
              Depending on your location, you may have the following rights
              regarding your personal information:
            </Typography>
            <Box component="ul" sx={{ pl: 3 }}>
              <li>
                <Typography paragraph>
                  <strong>Right to Access:</strong> Request a copy of the
                  personal data we hold about you.
                </Typography>
              </li>
              <li>
                <Typography paragraph>
                  <strong>Right to Rectification:</strong> Request correction of
                  inaccurate or incomplete personal data.
                </Typography>
              </li>
              <li>
                <Typography paragraph>
                  <strong>Right to Erasure:</strong> Request deletion of your
                  personal data (see Section 8).
                </Typography>
              </li>
              <li>
                <Typography paragraph>
                  <strong>Right to Data Portability:</strong> Request a copy of
                  your data in a structured, machine-readable format.
                </Typography>
              </li>
              <li>
                <Typography paragraph>
                  <strong>Right to Withdraw Consent:</strong> Withdraw consent
                  for data processing at any time.
                </Typography>
              </li>
              <li>
                <Typography paragraph>
                  <strong>Right to Object:</strong> Object to certain types of
                  data processing.
                </Typography>
              </li>
            </Box>
            <Typography paragraph>
              To exercise any of these rights, please contact us at{" "}
              <MuiLink href="mailto:contact@neurovers.com">
                contact@neurovers.com
              </MuiLink>
              . We will respond to your request within 30 days.
            </Typography>
            <Typography paragraph>
              <strong>For EEA/UK Residents:</strong> If you believe we are
              unlawfully processing your personal information, you have the
              right to lodge a complaint with your local data protection
              authority.
            </Typography>
          </Section>

          {/* Children's Privacy */}
          <Section title="10. Children's Privacy">
            <Typography paragraph>
              Our Services are not intended for children under 18 years of age.
              We do not knowingly collect personal information from children
              under 18. If you are a parent or guardian and believe your child
              has provided us with personal information, please contact us at{" "}
              <MuiLink href="mailto:contact@neurovers.com">
                contact@neurovers.com
              </MuiLink>
              .
            </Typography>
            <Typography paragraph>
              If we discover that we have collected personal information from a
              child under 18, we will take immediate steps to delete that
              information from our systems.
            </Typography>
          </Section>

          {/* Do Not Track */}
          <Section title="11. Do-Not-Track Signals">
            <Typography paragraph>
              Some web browsers include a Do-Not-Track (&quot;DNT&quot;) feature
              that signals to websites that you do not want your online activity
              tracked. As there is no uniform standard for DNT signals, we do
              not currently respond to DNT browser signals. If a standard is
              adopted in the future, we will update this policy accordingly.
            </Typography>
          </Section>

          {/* Updates to Policy */}
          <Section title="12. Updates to This Policy">
            <Typography paragraph>
              We may update this Privacy Policy from time to time to reflect
              changes in our practices or for legal, operational, or regulatory
              reasons. When we make material changes, we will:
            </Typography>
            <Box component="ul" sx={{ pl: 3, mb: 2 }}>
              <li>
                <Typography>
                  Update the &quot;Last updated&quot; date at the top of this
                  policy
                </Typography>
              </li>
              <li>
                <Typography>
                  Notify you via email or in-app notification for significant
                  changes
                </Typography>
              </li>
              <li>
                <Typography>
                  Post the updated policy on our website and application
                </Typography>
              </li>
            </Box>
            <Typography paragraph>
              We encourage you to review this Privacy Policy periodically to
              stay informed about how we protect your information.
            </Typography>
          </Section>

          {/* Contact Information */}
          <Section title="13. Contact Us">
            <Typography paragraph>
              If you have any questions, concerns, or requests regarding this
              Privacy Policy or our data practices, please contact us:
            </Typography>
            <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
              <Typography fontWeight={700} gutterBottom>
                NeuroVers
              </Typography>
              <Typography>Sousse, Tunisia</Typography>
              <Typography sx={{ mt: 2 }}>
                <strong>Email:</strong>{" "}
                <MuiLink href="mailto:contact@neurovers.com">
                  contact@neurovers.com
                </MuiLink>
              </Typography>
              <Typography>
                <strong>Phone:</strong> +216 23 045 642
              </Typography>
              <Typography>
                <strong>Website:</strong>{" "}
                <MuiLink
                  href="https://neurovers.com"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  https://neurovers.com
                </MuiLink>
              </Typography>
            </Paper>
          </Section>

          <Divider sx={{ my: 4 }} />

          <Typography variant="body2" color="text.secondary" textAlign="center">
            By using Heal, you acknowledge that you have read and understood
            this Privacy Policy and consent to the collection and use of your
            information as described herein.
          </Typography>

          <Box sx={{ mt: 3, textAlign: "center" }}>
            <Button component={Link} href="/terms" variant="outlined">
              View Terms of Use
            </Button>
          </Box>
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
