import { Star } from 'lucide-react';

export function GithubMark({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

export function StarOnGithubLink({
  repoStars,
  size = 'md',
  hideOnMobile = false,
}: {
  repoStars: number | null;
  size?: 'sm' | 'md';
  hideOnMobile?: boolean;
}) {
  const displayClass = hideOnMobile ? 'hidden sm:inline-flex' : 'inline-flex';
  const sizeClass =
    size === 'sm' ? 'h-8 rounded-lg px-2.5 text-xs' : 'h-9 rounded-xl px-3 text-xs sm:text-[13px]';
  return (
    <a
      href="https://github.com/kbtale/cool-readme-badges"
      target="_blank"
      rel="noreferrer"
      className={`cta-secondary ${displayClass} items-center gap-1.5 whitespace-nowrap font-semibold ${sizeClass}`}
    >
      <Star
        className="h-3.5 w-3.5 shrink-0 fill-[#f59e0b] text-[#b8820c]"
        aria-hidden="true"
      />
      <span>Star on GitHub</span>
      {repoStars !== null && repoStars > 0 && (
        <span className="ml-0.5 border-l border-[#e4e2dc] pl-2 font-mono text-[11px] font-semibold text-[#5c5b57] tabular-nums">
          {repoStars >= 1000 ? `${(repoStars / 1000).toFixed(1)}k` : repoStars}
        </span>
      )}
    </a>
  );
}
