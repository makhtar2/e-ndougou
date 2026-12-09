/** Chaque navigation rejoue une courte entrée : l'app se sent native, pas rechargée. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="entree-page">{children}</div>;
}
