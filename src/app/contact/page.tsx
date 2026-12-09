import { redirect } from 'next/navigation';

export default function ContactPage() {
  // Redirection immédiate vers le service d'assistance paysanne et la messagerie interne
  redirect('/service-client');
}
