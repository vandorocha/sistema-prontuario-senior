import { useState } from 'react';

interface ResidentAvatarProps {
  fullName: string;
  photoUrl?: string;
  size?: 'md' | 'lg';
}

function getInitials(fullName: string): string {
  return fullName
    .split(' ')
    .filter((part) => part.length > 2)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

/** Foto do residente com fallback para iniciais quando a imagem falha (rede lenta/offline). */
export function ResidentAvatar({ fullName, photoUrl, size = 'md' }: ResidentAvatarProps) {
  const [failed, setFailed] = useState(false);
  const dimension = size === 'lg' ? 'w-14 h-14 text-base' : 'w-12 h-12 text-sm';

  if (photoUrl && !failed) {
    return (
      <img
        src={photoUrl}
        alt={`Foto de ${fullName}`}
        onError={() => setFailed(true)}
        className={`${dimension} rounded-full object-cover border border-slate-200 shrink-0`}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${dimension} rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-700 shrink-0`}
    >
      {getInitials(fullName)}
    </div>
  );
}
