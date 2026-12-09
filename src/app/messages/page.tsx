import type { Metadata } from 'next';
import { Suspense } from 'react';
import Messagerie from '@/components/chat/Messagerie';

export const metadata: Metadata = {
  title: 'Messages',
  description: 'Discutez directement avec les vendeurs de la Vallée.',
};

export default function MessagesPage() {
  return (
    <Suspense fallback={null}>
      <Messagerie />
    </Suspense>
  );
}
