import { Link } from 'react-router-dom';

export function StudyLink({ to, children, back = false }: { to: string; children: string; back?: boolean }) {
  return (
    <Link to={to} className={'study-link' + (back ? ' study-link--back' : '')}>
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {back ? <path d="m10 5-7 7 7 7M3 12h18" /> : <><circle cx="12" cy="12" r="9" /><path d="m16.5 7.5-3 6-6 3 3-6z" /></>}
      </svg>
      {children}
      {!back && <span aria-hidden="true">→</span>}
    </Link>
  );
}
