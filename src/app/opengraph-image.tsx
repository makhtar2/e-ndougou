import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { SITE } from '@/data/site';

export const alt = `${SITE.name} · ${SITE.slogan}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image() {
  const logoData = await readFile(join(process.cwd(), 'public/logo.png'), 'base64');
  const logoSrc = `data:image/png;base64,${logoData}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 28,
          background: '#0a3d1e',
          backgroundImage:
            'radial-gradient(circle at 15% 15%, rgba(85,161,60,0.35), transparent 45%), radial-gradient(circle at 85% 85%, rgba(122,82,48,0.35), transparent 45%)',
          padding: 80,
        }}
      >
        <div
          style={{
            display: 'flex',
            width: 160,
            height: 160,
            borderRadius: '50%',
            background: '#f5f9fa',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 30px 60px -30px rgba(0,0,0,0.5)',
          }}
        >
          <img src={logoSrc} width={112} height={112} alt="" />
        </div>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', fontSize: 60, fontWeight: 700, color: '#f5f9fa' }}>
            {SITE.name}
          </div>
          <div style={{ display: 'flex', fontSize: 30, color: 'rgba(251,250,245,0.75)', textAlign: 'center', maxWidth: 900 }}>
            {SITE.slogan}
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
