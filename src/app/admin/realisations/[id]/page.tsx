import { notFound } from 'next/navigation';
import { requireAdmin } from '../../require-admin';
import RealisationForm from '../RealisationForm';
import { updateRealisation } from '../actions';
import { sql } from '@/lib/db';
import type { Realisation } from '@/data/realisations';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditRealisationPage({ params }: Props) {
  const { id } = await params;
  await requireAdmin();

  const rows = await sql<Realisation & { position: number }>`
    select id, titre, culture, surface, technique, resultats, description, image, icon, position
    from realisations
    where id = ${id}
  `;
  const realisation = rows[0];
  if (!realisation) notFound();

  const updateThisRealisation = updateRealisation.bind(null, id);

  return (
    <div className="space-y-6">
      <h1 className="h-display text-2xl md:text-3xl text-ink">Modifier : {realisation.titre}</h1>
      <RealisationForm
        action={updateThisRealisation}
        defaultValues={realisation}
        defaultPosition={realisation.position}
        submitLabel="Enregistrer"
      />
    </div>
  );
}
