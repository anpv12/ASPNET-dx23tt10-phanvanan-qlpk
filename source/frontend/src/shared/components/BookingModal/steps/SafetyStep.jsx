import { useEffect, useRef } from "react";
import { ChoiceButton } from "../BookingChrome.jsx";
import BookingStepHeading from "./BookingStepHeading.jsx";

function YesNoQuestion({ description, label, options, value, onChange }) {
  return (
    <fieldset className="booking-question">
      <legend>
        {label} <em>*</em>
      </legend>
      <p>{description}</p>
      <div className="booking-binary-options" role="radiogroup" aria-label={label}>
        {options.map((option) => (
          <ChoiceButton checked={value === option.value} key={option.value} onClick={() => onChange(option.value)}>
            <strong>{option.label}</strong>
          </ChoiceButton>
        ))}
      </div>
    </fieldset>
  );
}

function SafetyNotice({ copy, noticeRef }) {
  return (
    <aside className="booking-safety-notice" ref={noticeRef} role="alert">
      <strong>{copy.noticeTitle}</strong>
      <span>{copy.noticeText}</span>
    </aside>
  );
}

export default function SafetyStep({ booking, data, form, onChange }) {
  const copy = booking.flow.safety;
  const safetyNoticeRef = useRef(null);
  const needsSafetyGuidance = [form.suicidalIdeation, form.hallucinations, form.safetyConcern].includes("yes");

  useEffect(() => {
    if (needsSafetyGuidance) safetyNoticeRef.current?.scrollIntoView?.({ behavior: "auto", block: "center" });
  }, [needsSafetyGuidance]);

  return (
    <section className="booking-step-panel" aria-labelledby="bookingSafetyHeading">
      <BookingStepHeading booking={booking} headingId="bookingSafetyHeading" step="3" title={copy.title}>
        <p>{copy.lead}</p>
      </BookingStepHeading>
      <div className="booking-questions">
        <YesNoQuestion
          description={copy.suicidalQuestion}
          label={copy.suicidalLabel}
          options={data.yesNo}
          value={form.suicidalIdeation}
          onChange={(suicidalIdeation) =>
            onChange({ suicidalIdeation, ...(suicidalIdeation === "no" ? { suicideRiskLevel: "" } : {}) })
          }
        />
        {form.suicidalIdeation === "yes" ? (
          <fieldset className="booking-question booking-risk-question">
            <legend>
              {copy.riskLabel} <em>*</em>
            </legend>
            <div className="booking-risk-options" role="radiogroup" aria-label={copy.riskOptionsLabel}>
              {data.suicideRiskLevels.map((option) => (
                <ChoiceButton
                  checked={form.suicideRiskLevel === option.value}
                  key={option.value}
                  onClick={() => onChange({ suicideRiskLevel: option.value })}
                >
                  <strong>{option.label}</strong>
                </ChoiceButton>
              ))}
            </div>
          </fieldset>
        ) : null}
        {form.suicidalIdeation === "yes" ? <SafetyNotice copy={copy} noticeRef={safetyNoticeRef} /> : null}
        <YesNoQuestion
          description={copy.hallucinationsQuestion}
          label={copy.hallucinationsLabel}
          options={data.yesNo}
          value={form.hallucinations}
          onChange={(hallucinations) => onChange({ hallucinations })}
        />
        {form.suicidalIdeation !== "yes" && form.hallucinations === "yes" ? (
          <SafetyNotice copy={copy} noticeRef={safetyNoticeRef} />
        ) : null}
        <YesNoQuestion
          description={copy.safetyConcernQuestion}
          label={copy.safetyConcernLabel}
          options={data.yesNo}
          value={form.safetyConcern}
          onChange={(safetyConcern) => onChange({ safetyConcern })}
        />
        {form.suicidalIdeation !== "yes" && form.hallucinations !== "yes" && form.safetyConcern === "yes" ? (
          <SafetyNotice copy={copy} noticeRef={safetyNoticeRef} />
        ) : null}
      </div>
    </section>
  );
}
