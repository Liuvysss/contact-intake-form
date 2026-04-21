import { useMemo, useRef, useState } from 'react';

const initialForm = {
  displayName: '',
  contactMethod: 'email',
  contactValue: '',
  safeContactTime: '',
  message: '',
  consent: false,
  website: ''
};

const contactOptions = [
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone call' },
  { value: 'text', label: 'Text message' },
  { value: 'none', label: 'No reply needed' }
];

const calmErrors = {
  displayName: 'Add the name, initials, or word you want us to use.',
  contactMethod: 'Choose how you want this handled.',
  contactValue: 'Add the contact detail you want us to use.',
  message: 'Share a short note so we understand what you need.',
  consent: 'Confirm that you are ready to send this information.'
};

const methodLabels = {
  email: 'Email address',
  phone: 'Phone number',
  text: 'Phone number for text messages'
};

function App() {
  const [safeMode, setSafeMode] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({
    type: 'idle',
    message: 'You control what you share and how we may respond.'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const errorSummaryRef = useRef(null);

  const shellClass = safeMode
    ? 'min-h-screen bg-neutral-100 text-neutral-900'
    : 'min-h-screen bg-paper text-ink';

  const panelClass = safeMode
    ? 'border-neutral-300 bg-neutral-50 shadow-none'
    : 'border-stone-200 bg-white shadow-soft';

  const inputClass =
    'mt-2 block w-full rounded-md border border-stone-400 bg-white px-3 py-3 text-base text-ink shadow-sm transition placeholder:text-stone-500 hover:border-stone-600 focus:border-stone-900';

  const fieldHintClass = safeMode
    ? 'mt-2 text-sm text-neutral-700'
    : 'mt-2 text-sm text-stone-600';

  const liveStatusClass = useMemo(() => {
    const base = 'rounded-md border px-4 py-3 text-sm';

    if (status.type === 'success') {
      return `${base} border-green-700 bg-green-50 text-green-950`;
    }

    if (status.type === 'error') {
      return `${base} border-red-700 bg-red-50 text-red-950`;
    }

    return safeMode
      ? `${base} border-neutral-300 bg-neutral-100 text-neutral-800`
      : `${base} border-sea/40 bg-cyan-50 text-slate-900`;
  }, [safeMode, status.type]);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function validate(values) {
    const nextErrors = {};
    const trimmedName = values.displayName.trim();
    const trimmedMessage = values.message.trim();
    const trimmedContact = values.contactValue.trim();

    if (!trimmedName) nextErrors.displayName = calmErrors.displayName;
    if (!values.contactMethod) nextErrors.contactMethod = calmErrors.contactMethod;
    if (values.contactMethod !== 'none' && !trimmedContact) {
      nextErrors.contactValue = calmErrors.contactValue;
    }
    if (!trimmedMessage) nextErrors.message = calmErrors.message;
    if (!values.consent) nextErrors.consent = calmErrors.consent;

    if (values.contactMethod === 'email' && trimmedContact) {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(trimmedContact)) {
        nextErrors.contactValue = 'Use the email address you want us to use.';
      }
    }

    if ((values.contactMethod === 'phone' || values.contactMethod === 'text') && trimmedContact) {
      const digits = trimmedContact.replace(/\D/g, '');
      if (digits.length < 7) {
        nextErrors.contactValue = 'Use the phone number you want us to use.';
      }
    }

    return nextErrors;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = validate(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setStatus({
        type: 'error',
        message: 'A few details need attention before this can be sent.'
      });
      window.requestAnimationFrame(() => errorSummaryRef.current?.focus());
      return;
    }

    setIsSubmitting(true);
    setStatus({
      type: 'idle',
      message: 'Sending your note now.'
    });

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          displayName: form.displayName.trim(),
          contactMethod: form.contactMethod,
          contactValue: form.contactMethod === 'none' ? '' : form.contactValue.trim(),
          safeContactTime: form.safeContactTime.trim(),
          message: form.message.trim(),
          consent: form.consent,
          website: form.website,
          safeMode
        })
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok || payload?.ok !== true) {
        throw new Error(payload?.message ?? 'The form could not be sent right now.');
      }

      setForm(initialForm);
      setErrors({});
      setStatus({
        type: 'success',
        message: payload?.message ?? 'Your note was received. You remain in control of next steps.'
      });
    } catch (error) {
      setStatus({
        type: 'error',
        message:
          error?.message ??
          'The form could not be sent right now. Your information has not been saved here.'
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className={shellClass}>
      {!safeMode && (
        <div
          aria-hidden="true"
          className="h-2 w-full bg-[linear-gradient(90deg,#4f6f52,#2f6f73,#9a5b47)]"
        />
      )}

      <header className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div>
          <p className={safeMode ? 'text-sm text-neutral-700' : 'text-sm font-medium text-moss'}>
            Private contact intake
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-normal sm:text-3xl">
            Safe Contact Intake
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            role="switch"
            aria-checked={safeMode}
            onClick={() => setSafeMode((current) => !current)}
            className={
              safeMode
                ? 'rounded-md border border-neutral-600 bg-neutral-200 px-4 py-2 text-sm font-semibold text-neutral-950'
                : 'rounded-md border border-stone-400 bg-white px-4 py-2 text-sm font-semibold text-ink shadow-sm hover:bg-stone-50'
            }
          >
            Safe mode {safeMode ? 'on' : 'off'}
          </button>
          <button
            type="button"
            onClick={() => window.location.replace('https://www.weather.gov/')}
            className="rounded-md border border-stone-500 bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-800"
          >
            Quick exit
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 pb-10 sm:px-6 lg:px-8">
        <section
          aria-labelledby="intake-title"
          className={`rounded-lg border ${panelClass} overflow-hidden`}
        >
          <div className="grid gap-0 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)]">
            {!safeMode && (
              <aside className="border-b border-stone-200 bg-stone-50 p-6 lg:border-b-0 lg:border-r">
                <h2 id="intake-title" className="text-xl font-semibold text-ink">
                  You choose what to share.
                </h2>
                <p className="mt-4 text-base leading-7 text-stone-700">
                  This form only asks for details needed to respond with care. Choose no reply if
                  saving the note is enough.
                </p>
                <dl className="mt-8 space-y-5 text-sm">
                  <div>
                    <dt className="font-semibold text-ink">Privacy</dt>
                    <dd className="mt-1 text-stone-700">
                      Contact details are sent only when you choose Send.
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-ink">Control</dt>
                    <dd className="mt-1 text-stone-700">
                      You can leave optional fields blank and choose the safest way to reply.
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-ink">Care</dt>
                    <dd className="mt-1 text-stone-700">
                      Plain language keeps each step calm.
                    </dd>
                  </div>
                </dl>
              </aside>
            )}

            <div className={safeMode ? 'p-5 sm:p-7 lg:col-span-2' : 'p-5 sm:p-7'}>
              {safeMode && (
                <div className="mb-6">
                  <h2 id="intake-title" className="text-xl font-semibold text-neutral-950">
                    Contact form
                  </h2>
                  <p className="mt-2 text-sm text-neutral-700">
                    Neutral display is on. You still control what is sent.
                  </p>
                </div>
              )}

              <div
                id="form-status"
                role="status"
                aria-live="polite"
                aria-atomic="true"
                className={liveStatusClass}
              >
                {status.message}
              </div>

              {Object.keys(errors).length > 0 && (
                <div
                  ref={errorSummaryRef}
                  tabIndex="-1"
                  role="alert"
                  className="mt-5 rounded-md border border-red-700 bg-red-50 px-4 py-3 text-sm text-red-950"
                >
                  <p className="font-semibold">Please review these details:</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5">
                    {Object.entries(errors).map(([field, message]) => (
                      <li key={field}>
                        <a className="underline" href={`#${field}`}>
                          {message}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <form className="mt-7 space-y-6" onSubmit={handleSubmit} noValidate>
                <div className="honeypot" aria-hidden="true">
                  <label htmlFor="website">Website</label>
                  <input
                    id="website"
                    name="website"
                    type="text"
                    tabIndex="-1"
                    autoComplete="off"
                    value={form.website}
                    onChange={(event) => updateField('website', event.target.value)}
                  />
                </div>

                <div>
                  <label htmlFor="displayName" className="block text-sm font-semibold">
                    Name or initials
                  </label>
                  <input
                    id="displayName"
                    name="displayName"
                    type="text"
                    autoComplete="name"
                    className={inputClass}
                    value={form.displayName}
                    onChange={(event) => updateField('displayName', event.target.value)}
                    aria-invalid={errors.displayName ? 'true' : 'false'}
                    aria-describedby={errors.displayName ? 'displayName-error' : 'displayName-hint'}
                    required
                  />
                  {errors.displayName ? (
                    <p id="displayName-error" className="mt-2 text-sm font-medium text-red-700">
                      {errors.displayName}
                    </p>
                  ) : (
                    <p id="displayName-hint" className={fieldHintClass}>
                      Use any name, initials, or word that feels comfortable.
                    </p>
                  )}
                </div>

                <fieldset
                  id="contactMethod"
                  aria-describedby={errors.contactMethod ? 'contactMethod-error' : undefined}
                >
                  <legend className="text-sm font-semibold">How should we respond?</legend>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {contactOptions.map((option) => (
                      <label
                        key={option.value}
                        className={
                          form.contactMethod === option.value
                            ? 'flex min-h-14 cursor-pointer items-center gap-3 rounded-md border-2 border-stone-900 bg-stone-100 px-3 py-3'
                            : 'flex min-h-14 cursor-pointer items-center gap-3 rounded-md border border-stone-400 bg-white px-3 py-3 hover:border-stone-700'
                        }
                      >
                        <input
                          id={`contact-${option.value}`}
                          name="contactMethod"
                          type="radio"
                          value={option.value}
                          checked={form.contactMethod === option.value}
                          onChange={(event) => {
                            updateField('contactMethod', event.target.value);
                            if (event.target.value === 'none') updateField('contactValue', '');
                          }}
                          className="h-5 w-5 accent-stone-900"
                        />
                        <span className="text-sm font-medium">{option.label}</span>
                      </label>
                    ))}
                  </div>
                  {errors.contactMethod && (
                    <p id="contactMethod-error" className="mt-2 text-sm font-medium text-red-700">
                      {errors.contactMethod}
                    </p>
                  )}
                </fieldset>

                {form.contactMethod !== 'none' && (
                  <div>
                    <label htmlFor="contactValue" className="block text-sm font-semibold">
                      {methodLabels[form.contactMethod] ?? 'Contact detail'}
                    </label>
                    <input
                      id="contactValue"
                      name="contactValue"
                      type={form.contactMethod === 'email' ? 'email' : 'tel'}
                      autoComplete={form.contactMethod === 'email' ? 'email' : 'tel'}
                      className={inputClass}
                      value={form.contactValue}
                      onChange={(event) => updateField('contactValue', event.target.value)}
                      aria-invalid={errors.contactValue ? 'true' : 'false'}
                      aria-describedby={
                        errors.contactValue ? 'contactValue-error' : 'contactValue-hint'
                      }
                      required
                    />
                    {errors.contactValue ? (
                      <p id="contactValue-error" className="mt-2 text-sm font-medium text-red-700">
                        {errors.contactValue}
                      </p>
                    ) : (
                      <p id="contactValue-hint" className={fieldHintClass}>
                        Add only the contact detail you want us to use.
                      </p>
                    )}
                  </div>
                )}

                <div>
                  <label htmlFor="safeContactTime" className="block text-sm font-semibold">
                    Safer times or notes for contact
                  </label>
                  <textarea
                    id="safeContactTime"
                    name="safeContactTime"
                    rows="3"
                    className={inputClass}
                    value={form.safeContactTime}
                    onChange={(event) => updateField('safeContactTime', event.target.value)}
                    aria-describedby="safeContactTime-hint"
                  />
                  <p id="safeContactTime-hint" className={fieldHintClass}>
                    Optional. Share timing, wording, or caller ID details that help.
                  </p>
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-semibold">
                    What would you like us to know?
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows="6"
                    maxLength="2000"
                    className={inputClass}
                    value={form.message}
                    onChange={(event) => updateField('message', event.target.value)}
                    aria-invalid={errors.message ? 'true' : 'false'}
                    aria-describedby={errors.message ? 'message-error' : 'message-hint'}
                    required
                  />
                  {errors.message ? (
                    <p id="message-error" className="mt-2 text-sm font-medium text-red-700">
                      {errors.message}
                    </p>
                  ) : (
                    <p id="message-hint" className={fieldHintClass}>
                      Keep this as brief as you want. {form.message.length}/2000
                    </p>
                  )}
                </div>

                <div className="rounded-md border border-stone-300 bg-stone-50 px-4 py-4">
                  <label className="flex gap-3">
                    <input
                      id="consent"
                      name="consent"
                      type="checkbox"
                      checked={form.consent}
                      onChange={(event) => updateField('consent', event.target.checked)}
                      className="mt-1 h-5 w-5 shrink-0 accent-stone-900"
                      aria-invalid={errors.consent ? 'true' : 'false'}
                      aria-describedby={errors.consent ? 'consent-error' : 'consent-hint'}
                      required
                    />
                    <span>
                      <span className="block text-sm font-semibold">
                        I am ready to send this information.
                      </span>
                      <span id="consent-hint" className={fieldHintClass}>
                        You can choose no reply, and you can share only what feels necessary.
                      </span>
                    </span>
                  </label>
                  {errors.consent && (
                    <p id="consent-error" className="mt-2 text-sm font-medium text-red-700">
                      {errors.consent}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-3 border-t border-stone-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
                  <p className={safeMode ? 'text-sm text-neutral-700' : 'text-sm text-stone-600'}>
                    Your details are sent only after you choose Send safely.
                  </p>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="min-h-12 rounded-md bg-stone-950 px-5 py-3 text-base font-semibold text-white hover:bg-stone-800 disabled:cursor-not-allowed disabled:bg-stone-500"
                  >
                    {isSubmitting ? 'Sending' : 'Send safely'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
