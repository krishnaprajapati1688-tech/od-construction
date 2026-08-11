'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Send,
  CheckCircle2,
  Loader2,
  Paperclip,
} from 'lucide-react';

type Status = 'idle' | 'submitting' | 'success' | 'error';

const serviceOptions = [
  'Building Construction',
  'Commercial Construction',
  'Residential Construction',
  'RCC Work',
  'Road Works',
  'Sewer Line Works',
  'Industrial Projects',
  'Renovation',
  'Turnkey Projects',
  'Other',
];

export default function ContactForm() {
  const [status, setStatus] = useState<Status>('idle');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [fileName, setFileName] = useState('');

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    const form = e.currentTarget;
    const data = new FormData(form);

    const name = String(data.get('name') || '').trim();
    const phone = String(data.get('phone') || '').trim();
    const email = String(data.get('email') || '').trim();
    const message = String(data.get('message') || '').trim();

    const resumeEntry = data.get('resume');

    const resume =
      resumeEntry instanceof File && resumeEntry.size > 0
        ? resumeEntry
        : null;

    const newErrors: Record<string, string> = {};

    // Name validation
    if (name.length < 2) {
      newErrors.name = 'Please enter your full name.';
    }

    // Phone validation
    if (!/^[0-9+\s-]{8,15}$/.test(phone)) {
      newErrors.phone =
        'Please enter a valid phone number.';
    }

    // Email validation
    if (
      email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      newErrors.email =
        'Please enter a valid email.';
    }

    // Message validation
    if (message.length < 10) {
      newErrors.message =
        'Tell us a little more about your project.';
    }

    // File validation
    if (resume) {
      const allowedTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      ];

      const extension =
        resume.name.split('.').pop()?.toLowerCase() || '';

      const allowedExtensions = ['pdf', 'doc', 'docx'];

      if (
        !allowedTypes.includes(resume.type) &&
        !allowedExtensions.includes(extension)
      ) {
        newErrors.resume =
          'Please upload a PDF or Word document.';
      }

      if (resume.size > 10 * 1024 * 1024) {
        newErrors.resume =
          'Resume must be smaller than 10 MB.';
      }
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    setStatus('submitting');

    try {
      /*
       * FormSubmit native multipart submission.
       * This is required for file attachments.
       */

      form.action =
        'https://formsubmit.co/odconstruction2022@gmail.com';

      form.method = 'POST';

      form.enctype = 'multipart/form-data';

      form.target = 'formsubmit-frame';

      // Subject
      const subjectInput =
        document.createElement('input');

      subjectInput.type = 'hidden';
      subjectInput.name = '_subject';
      subjectInput.value =
        `New OD Construction Website Enquiry - ${name}`;

      form.appendChild(subjectInput);

      // Email template
      const templateInput =
        document.createElement('input');

      templateInput.type = 'hidden';
      templateInput.name = '_template';
      templateInput.value = 'table';

      form.appendChild(templateInput);

      // Disable captcha
      const captchaInput =
        document.createElement('input');

      captchaInput.type = 'hidden';
      captchaInput.name = '_captcha';
      captchaInput.value = 'false';

      form.appendChild(captchaInput);

      /*
       * Native browser submission.
       * The selected PDF/Word file is included automatically.
       */
      HTMLFormElement.prototype.submit.call(form);

      /*
       * Show success after submission has been sent.
       */
      setTimeout(() => {
        setStatus('success');
        setErrors({});
        setFileName('');
        form.reset();

        // Remove temporary hidden fields
        subjectInput.remove();
        templateInput.remove();
        captchaInput.remove();

        // Restore form state
        form.removeAttribute('action');
        form.removeAttribute('method');
        form.removeAttribute('target');
        form.removeAttribute('enctype');
      }, 2500);
    } catch (error) {
      console.error('Contact form error:', error);

      setStatus('error');
    }
  }

  function handleFileChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];

    if (!file) {
      setFileName('');
      return;
    }

    setFileName(file.name);

    setErrors((previous) => ({
      ...previous,
      resume: '',
    }));
  }

  // Success screen
  if (status === 'success') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center rounded-2xl bg-gold-500/10 p-12 text-center"
      >
        <CheckCircle2
          className="text-gold-500"
          size={44}
        />

        <h3 className="mt-5 font-display text-xl font-semibold text-midnight-900 dark:text-white">
          Thank you!
        </h3>

        <p className="mt-2 max-w-sm text-sm text-midnight-600 dark:text-white/60">
          Your enquiry has been received. Our team
          will get back to you within 24 hours.
        </p>

        <button
          type="button"
          onClick={() => {
            setStatus('idle');
            setErrors({});
            setFileName('');
          }}
          className="mt-6 text-sm font-medium text-gold-600 underline underline-offset-4 dark:text-gold-400"
        >
          Send another message
        </button>
      </motion.div>
    );
  }

  return (
    <>
      <form
        onSubmit={handleSubmit}
        noValidate
        encType="multipart/form-data"
        className="space-y-5"
      >
        {/* Name + Phone */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="dim-tick mb-2 block text-midnight-500 dark:text-white/45">
              Full Name *
            </label>

            <input
              name="name"
              type="text"
              placeholder="Your name"
              required
              className="w-full rounded-xl border border-midnight-900/15 bg-white px-4 py-3 text-sm text-midnight-900 outline-none transition focus:border-gold-500 dark:border-white/15 dark:bg-midnight-900 dark:text-white"
            />

            {errors.name && (
              <p className="mt-1.5 text-xs text-red-500">
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label className="dim-tick mb-2 block text-midnight-500 dark:text-white/45">
              Phone Number *
            </label>

            <input
              name="phone"
              type="tel"
              placeholder="+91 00000 00000"
              required
              className="w-full rounded-xl border border-midnight-900/15 bg-white px-4 py-3 text-sm text-midnight-900 outline-none transition focus:border-gold-500 dark:border-white/15 dark:bg-midnight-900 dark:text-white"
            />

            {errors.phone && (
              <p className="mt-1.5 text-xs text-red-500">
                {errors.phone}
              </p>
            )}
          </div>
        </div>

        {/* Email + Service */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="dim-tick mb-2 block text-midnight-500 dark:text-white/45">
              Email Address
            </label>

            <input
              name="email"
              type="email"
              placeholder="you@email.com"
              className="w-full rounded-xl border border-midnight-900/15 bg-white px-4 py-3 text-sm text-midnight-900 outline-none transition focus:border-gold-500 dark:border-white/15 dark:bg-midnight-900 dark:text-white"
            />

            {errors.email && (
              <p className="mt-1.5 text-xs text-red-500">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label className="dim-tick mb-2 block text-midnight-500 dark:text-white/45">
              Service Required
            </label>

            <select
              name="service"
              className="w-full rounded-xl border border-midnight-900/15 bg-white px-4 py-3 text-sm text-midnight-900 outline-none transition focus:border-gold-500 dark:border-white/15 dark:bg-midnight-900 dark:text-white"
            >
              {serviceOptions.map((service) => (
                <option
                  key={service}
                  value={service}
                >
                  {service}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Project Details */}
        <div>
          <label className="dim-tick mb-2 block text-midnight-500 dark:text-white/45">
            Project Details *
          </label>

          <textarea
            name="message"
            rows={5}
            placeholder="Tell us about your project — location, scope, and timeline."
            required
            className="w-full rounded-xl border border-midnight-900/15 bg-white px-4 py-3 text-sm text-midnight-900 outline-none transition focus:border-gold-500 dark:border-white/15 dark:bg-midnight-900 dark:text-white"
          />

          {errors.message && (
            <p className="mt-1.5 text-xs text-red-500">
              {errors.message}
            </p>
          )}
        </div>

        {/* Resume Upload */}
        <div>
          <label
            htmlFor="resume-upload"
            className="dim-tick mb-2 block text-midnight-500 dark:text-white/45"
          >
            Resume / Document
          </label>

          <div className="rounded-xl border border-dashed border-midnight-900/20 bg-white p-4 dark:border-white/15 dark:bg-midnight-900">
            <div className="flex items-center gap-3">
              <Paperclip
                size={18}
                className="shrink-0 text-gold-500"
              />

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-midnight-700 dark:text-white/80">
                  {fileName || 'No file selected'}
                </p>
              </div>

              <label
                htmlFor="resume-upload"
                className="shrink-0 cursor-pointer rounded-full bg-gold-500 px-4 py-2 text-xs font-semibold text-midnight-950 transition hover:bg-gold-400"
              >
                Choose File
              </label>

              <input
                id="resume-upload"
                name="resume"
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={handleFileChange}
                className="sr-only"
              />
            </div>
          </div>

          {errors.resume && (
            <p className="mt-1.5 text-xs text-red-500">
              {errors.resume}
            </p>
          )}

          <p className="mt-1.5 text-xs text-midnight-500 dark:text-white/40">
            PDF or Word document • Maximum 10 MB
          </p>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={status === 'submitting'}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold-500 px-7 py-4 text-sm font-semibold text-midnight-950 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-gold-400 hover:shadow-xl hover:shadow-gold-500/20 disabled:pointer-events-none disabled:opacity-60 sm:w-auto"
        >
          {status === 'submitting' ? (
            <>
              <Loader2
                size={16}
                className="animate-spin"
              />
              Sending...
            </>
          ) : (
            <>
              Send Enquiry
              <Send size={15} />
            </>
          )}
        </button>

        {status === 'error' && (
          <p className="text-sm text-red-500">
            Something went wrong. Please call us directly
            instead.
          </p>
        )}
      </form>

      {/* Hidden iframe */}
      <iframe
        name="formsubmit-frame"
        title="FormSubmit response"
        className="hidden"
      />
    </>
  );
}