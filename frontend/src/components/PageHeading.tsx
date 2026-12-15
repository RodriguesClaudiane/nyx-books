import type { ReactNode } from 'react';
import { Plus } from 'lucide-react';

type PageHeadingProps = {
  title: string;
  description: string;
  action: string;
  onAction: () => void;
  children: ReactNode;
};

export function PageHeading({
  title,
  description,
  action,
  onAction,
  children,
}: PageHeadingProps) {
  return (
    <section className="page-content">
      <div className="page-heading">
        <div>
          <p className="eyebrow">NYXBOOK / GERENCIAMENTO</p>
          <h1>{title}</h1>
          <p className="subtitle">{description}</p>
        </div>
        <button className="primary" onClick={onAction}>
          <Plus size={17} />
          {action}
        </button>
      </div>
      {children}
    </section>
  );
}
