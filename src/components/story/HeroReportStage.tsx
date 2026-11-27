import { Check, Image as Picture, Mic, SquarePen } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ASSETS } from '../../lib/assets';

const BASE_FIELDS = {
  Category: 'Road damage / Pothole',
  Location: 'Sector 14, near the community park',
  Duration: '5 days',
  Description: 'Large pothole outside the residential building.',
};

export function Wave() {
  return (
    <div className="my-[22px] flex h-[52px] items-center gap-[3px]" aria-hidden="true">
      {Array.from({ length: 40 }, (_, i) => (
        <i
          key={i}
          className="hero-wave-bar block w-[3px] rounded-[5px] bg-[#75b9a8]"
          style={{
            height: `${13 + Math.abs(Math.sin(i * 0.87) * Math.cos(i * 0.18)) * 84}%`,
            animationDelay: `${i * -0.073}s`,
          }}
        />
      ))}
    </div>
  );
}

export function HeroReportStage({
  phase,
  progress,
}: {
  phase: number;
  progress: number;
}) {
  const [fields, setFields] = useState(BASE_FIELDS);
  const [edit, setEdit] = useState(false);
  const [saved, setSaved] = useState('');
  const [local, setLocal] = useState(true);
  const resultRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (saved) resultRef.current?.focus();
  }, [saved]);

  const detail =
    phase >= 4 && fields.Description === BASE_FIELDS.Description
      ? `${fields.Description} A school is nearby.`
      : fields.Description;
  const record = { ...fields, Description: detail };

  const save = () => {
    const id = `NS-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    try {
      localStorage.setItem(`nagriksuno-demo-${id}`, JSON.stringify(record));
      setLocal(true);
    } catch {
      setLocal(false);
    }
    setSaved(id);
  };

  const lines =
    phase <= 3
      ? 'There is a large pothole outside my building in Sector 14. It has been there for five days.'
      : 'There is also a school nearby.';

  return (
    <div className="hero-appear mx-auto grid w-full max-w-[1250px] grid-cols-1 items-center gap-[18px] min-[900px]:grid-cols-[1fr_1.25fr] min-[900px]:gap-[8%]">
      <div>
        <span className="font-mono-tabular flex items-center gap-2.5 text-[12px] font-semibold tracking-[0.095em] text-[#456d60]">
          <Mic className="h-[14px] w-[14px]" /> VOICE ASSISTANT
        </span>
        <h2
          key={phase <= 3 ? 'h-speak' : phase === 4 ? 'h-organise' : 'h-review'}
          className="hero-appear font-display my-5 text-[clamp(2.125rem,4vw,4.5rem)] leading-[1.03] font-normal tracking-[-0.05em] text-[#293633]"
        >
          {phase <= 3
            ? 'Can you tell me what happened?'
            : phase === 4
              ? 'A report takes shape.'
              : 'Review your complaint.'}
        </h2>
        <Wave />
        <p className="text-[17px] leading-[1.45] text-[#293633] min-[900px]:text-[21px]">
          “
          {phase === 3
            ? lines
                .split(' ')
                .slice(0, Math.max(3, Math.ceil(progress * 22)))
                .join(' ')
            : lines}
          ”
        </p>
        <p
          key={phase <= 3 ? 'm-speak' : phase === 4 ? 'm-organise' : 'm-review'}
          className="hero-appear mt-4 text-[14px] text-[#566760]"
        >
          {phase === 4
            ? 'Thank you. I’ve added that important location detail.'
            : phase >= 5
              ? 'Your complaint is ready. Would you like to review it?'
              : 'Illustrative citizen transcript'}
        </p>
      </div>

      <article
        className="hero-develop rounded-[12px] border border-[#d9e5de] bg-white p-[clamp(16px,2.4vw,38px)] shadow-[0_7px_35px_rgba(39,75,56,0.043)]"
        aria-label="Complaint document"
      >
        {saved ? (
          <div className="hero-appear">
            <Check className="hero-draw-check h-10 w-10 text-[#408772]" />
            <h3
              ref={resultRef}
              tabIndex={-1}
              className="font-display my-[15px] text-[26px] leading-[1.15] font-medium tracking-[-0.035em] text-[#293633]"
            >
              Your complaint has been saved!
            </h3>
            <p className="my-3.5 text-[#566760]">
              {record.Category} · {record.Location}
            </p>
            <b className="font-mono text-[#293633]">{saved}</b>
            <p className="my-3.5 text-[14px] text-[#566760]">
              {local ? 'Saved on this device.' : 'Saved for this session.'} This demo
              reference is issued by NagrikSuno. Government filing requires a
              separate submission.
            </p>
            <button
              type="button"
              onClick={() => setSaved('')}
              className="btn-press inline-flex items-center justify-center rounded-full border border-[#bbcec5] bg-white px-[23px] py-[14px] text-[15px] font-semibold text-[#183b33] transition-colors hover:border-[#75b9a8]"
            >
              Back to review
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between text-[#526d60]">
              <span className="font-mono-tabular text-[12px] font-semibold tracking-[0.095em] text-[#456d60]">
                CIVIC REPORT
              </span>
              <span className="font-mono-tabular rounded-[10px] bg-[#eaf5ef] px-2 py-1 text-[12px] font-medium text-[#526d60]">
                {edit ? 'Editing' : phase < 5 ? 'Draft' : 'Ready for review'}
              </span>
            </div>
            <h3 className="font-display my-[15px] text-[26px] leading-[1.15] font-medium tracking-[-0.035em] text-[#293633]">
              Neighbourhood complaint
            </h3>
            {Object.entries(record).map(([k, v], i) => {
              const waiting = phase === 3 && progress < (i + 1) * 0.19;
              return (
                <div
                  key={k}
                  className={`grid grid-cols-[95px_1fr] gap-2.5 border-t border-[#e5ede9] py-[9px] text-[15px] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    waiting ? 'translate-y-2.5 opacity-0' : 'translate-y-0 opacity-100'
                  }`}
                >
                  <label
                    htmlFor={`hero-field-${k}`}
                    className="text-[13px] text-[#65766d]"
                  >
                    {k}
                  </label>
                  {edit ? (
                    <input
                      id={`hero-field-${k}`}
                      value={v}
                      onChange={(e) =>
                        setFields({ ...record, [k]: e.target.value })
                      }
                      className="w-full rounded-[4px] border border-[#bfd0c7] bg-[#f8faf8] px-2.5 py-1.5 text-[15px] text-[#293633]"
                    />
                  ) : (
                    <span className={!waiting ? 'hero-ink' : ''}>{v}</span>
                  )}
                </div>
              );
            })}
            <div className="my-2 flex items-center gap-2.5 text-[13px] text-[#293633]">
              <img
                src={ASSETS.heroStreet}
                alt="Pothole evidence"
                className="h-[38px] w-[54px] rounded-[3px] object-cover object-bottom"
              />
              <Picture className="h-[15px] w-[15px]" /> Photo attached
            </div>
            {phase >= 5 && (
              <div className="hero-appear mt-[15px] flex flex-wrap items-center gap-4">
                {edit ? (
                  <button
                    type="button"
                    disabled={Object.values(record).some((v) => !v.trim())}
                    onClick={() => setEdit(false)}
                    className="btn-press inline-flex items-center justify-center rounded-full bg-[#9bd4c4] px-[23px] py-[14px] text-[15px] font-semibold text-[#183b33] transition-colors hover:bg-[#86c5b4] disabled:opacity-45"
                  >
                    Save changes
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={save}
                      className="btn-press inline-flex items-center gap-[9px] rounded-full bg-[#9bd4c4] px-[23px] py-[14px] text-[15px] font-semibold text-[#183b33] transition-colors hover:bg-[#86c5b4]"
                    >
                      <Check className="h-4 w-4" />
                      Confirm details
                    </button>
                    <button
                      type="button"
                      onClick={() => setEdit(true)}
                      className="btn-press inline-flex items-center gap-[9px] bg-transparent text-[14px] font-medium text-[#293633] transition-colors hover:text-[#377b69]"
                    >
                      <SquarePen className="h-[15px] w-[15px] text-[#467c6e]" />
                      Edit information
                    </button>
                  </>
                )}
              </div>
            )}
          </>
        )}
      </article>
    </div>
  );
}
