import type { ReactNode } from 'react';
import infoIcon from './assets/info.svg';
import { TIPS } from './tips';

export const Info = ({ of, tip }: { of?: string; tip?: string }) => {
  const text = tip ?? (of ? TIPS[of] : undefined);
  return (
    <span tabIndex={0} aria-label={text} className="group relative inline-flex shrink-0 cursor-help outline-none">
      <img src={infoIcon} alt="" width={20} height={20} />
      {text && (
        <span role="tooltip" className="pointer-events-none invisible absolute bottom-full left-0 z-50 mb-2 w-64 -translate-x-3 rounded-lg bg-ink px-3 py-2 text-left text-[13px] font-normal normal-case leading-snug tracking-normal text-white opacity-0 shadow-lg transition-opacity group-hover:visible group-hover:opacity-100 group-focus:visible group-focus:opacity-100">
          {text}
        </span>
      )}
    </span>
  );
};

export function Toggle({ checked, onChange, disabled }: { checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={checked} disabled={disabled} onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${checked ? 'bg-blue500' : 'bg-line'}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
    </button>
  );
}

export function Row({ title, desc, checked, onChange, disabled }:
  { title: string; desc: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <div className="flex items-center gap-6 border-t border-line py-4">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex items-center gap-1.5 text-base font-medium text-ink">{title}<Info of={title} tip={TIPS[title] ?? desc} /></div>
        <p className="text-sm text-muted">{desc}</p>
      </div>
      <Toggle checked={checked} onChange={onChange} disabled={disabled} />
    </div>
  );
}

export function Radio({ checked, onChange, label, desc }: { checked: boolean; onChange: () => void; label: string; desc?: string }) {
  return (
    <button type="button" onClick={onChange} className="flex flex-1 flex-col items-start gap-0.5 text-left">
      <span className="flex items-center gap-2 py-1">
        <span className={`size-[18px] shrink-0 rounded-full bg-white ${checked ? 'border-[5.5px] border-blue500' : 'border-[1.5px] border-[#d1d5db]'}`} />
        <span className={`text-[15px] ${checked ? 'font-semibold text-navy' : 'font-medium text-body'}`}>{label}</span>
      </span>
      {desc && <span className="text-[13px] text-muted">{desc}</span>}
    </button>
  );
}

export function Card({ icon, title, desc, action, children }: { icon: string; title: string; desc: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col rounded-[20px] bg-white px-6 pb-2 pt-6 shadow-card">
      <header className="flex items-center gap-3.5 pb-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue50"><img src={icon} alt="" width={24} height={24} /></span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h3 className="flex items-center gap-1.5 text-xl font-semibold text-ink">{title}<Info of={title} /></h3>
          <p className="text-sm text-muted">{desc}</p>
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}

export function Group({ title, desc, children }: { title: string; desc: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="flex items-center gap-1.5 text-[22px] font-semibold text-ink">{title}<Info of={title} /></h2>
        <p className="text-sm text-muted">{desc}</p>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-3">{children}</div>
    </section>
  );
}
