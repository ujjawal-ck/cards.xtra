/**
 * privacyContent.ts — copy for the Privacy Policy screen.
 *
 * Carried over from Cards.xtra (Figma "legal/privacy-policy") with the
 * Usage Access section removed (GainKaro has no cashback-reminder module).
 * CashKaro legal must review or replace this text before a Play release.
 */
import { SUPPORT_EMAIL } from '../config/support';

export const PRIVACY_LAST_UPDATED = 'Last updated: 1 January 2026';

export interface PrivacySection {
  /** Section title WITHOUT the leading number — the screen adds "1. " etc. */
  heading: string;
  /** Body paragraph. Use '\n' for hard line breaks (e.g. Contact Us). */
  body: string;
}

export const PRIVACY_SECTIONS: PrivacySection[] = [
  {
    heading: 'Introduction',
    body: 'GainKaro ("we", "our", "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, share, and protect your personal information when you use our mobile app, website, or services.',
  },
  {
    heading: 'Information We Collect',
    body: 'We collect information you provide directly to us, such as your name, email address, phone number, date of birth, and payment details. We also automatically collect device information, IP addresses, app usage data, and browsing activity through cookies and similar technologies.',
  },
  {
    heading: 'How We Use Your Information',
    body: 'We use your information to: (a) provide and improve our services, (b) process Cashback and Rewards, (c) communicate with you about offers and updates, (d) prevent fraud and ensure security, (e) comply with legal obligations, and (f) personalize your experience.',
  },
  {
    heading: 'Sharing of Information',
    body: 'We share your information with: (a) retailers and partner merchants to track your purchases for Cashback, (b) payment service providers to process withdrawals, (c) analytics and marketing partners, and (d) law enforcement when required by law. We do not sell your personal information.',
  },
  {
    heading: 'Data Retention',
    body: 'We retain your personal information for as long as your account is active or as needed to provide services. We may retain certain information for up to 7 years to comply with tax and legal obligations.',
  },
  {
    heading: 'Your Rights',
    body: `You have the right to: access your data, correct inaccuracies, delete your account, opt out of marketing communications, and request a copy of your data. To exercise these rights, contact ${SUPPORT_EMAIL}.`,
  },
  {
    heading: 'Security',
    body: 'We implement industry-standard security measures including encryption, secure servers, and access controls to protect your data. However, no system is completely secure — please use strong passwords and notify us of any suspicious activity.',
  },
  {
    heading: 'Cookies',
    body: 'We use cookies and similar tracking technologies to enable Cashback tracking, remember your preferences, analyze traffic, and personalize content. You can control cookies through your browser settings, but disabling them may affect tracking.',
  },
  {
    heading: 'Third-Party Links',
    body: 'Our app may contain links to third-party retailers. We are not responsible for the privacy practices of these external sites. Please review their privacy policies before sharing information.',
  },
  {
    heading: "Children's Privacy",
    body: 'GainKaro is not intended for users under 18 years of age. We do not knowingly collect information from children. If you believe a child has provided us with information, please contact us immediately.',
  },
  {
    heading: 'Changes to This Policy',
    body: 'We may update this Privacy Policy from time to time. Significant changes will be notified via the app or email. Continued use of the service after changes means you accept the updated policy.',
  },
  {
    heading: 'Contact Us',
    body: `For questions about this Privacy Policy or your data, contact us at:\nEmail: ${SUPPORT_EMAIL}\nAddress: Pouring Pounds, Gurgaon, India`,
  },
];
