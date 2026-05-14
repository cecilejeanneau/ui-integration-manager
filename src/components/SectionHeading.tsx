type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  description: string;
};

export function SectionHeading({ eyebrow, title, description }: SectionHeadingProps) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-medium uppercase tracking-[0.28em] text-sky-300/80">
        {eyebrow}
      </p>
      <h2 className="font-roboto text-2xl text-white sm:text-3xl">{title}</h2>
      <p className="max-w-2xl text-sm leading-6 text-slate-300">{description}</p>
    </div>
  );
}