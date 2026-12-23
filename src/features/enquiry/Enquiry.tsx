import axios from 'axios'
import { useMutation } from '@tanstack/react-query'
import { useForm, type FieldErrors, type Resolver } from 'react-hook-form'
import { Link, useSearchParams } from 'react-router-dom'
import { z } from 'zod'
import { services } from '../content/data'

const recipients = ['dlamini.sibahle@luminaricollective.com', 'mndebele.nondumiso@luminaricollective.com']

const serviceOptions: Record<string, string> = Object.fromEntries([
  ...services.map(service => [service.slug, service.title]),
  ['open-brief', 'An open brief / multiple services'],
])

const brief = z.object({
  name: z.string().trim().min(1, 'Enter your name.').max(100, 'Use up to 100 characters.'),
  email: z.string().trim().email('Enter a valid email address.').max(254),
  organisation: z.string().trim().max(160),
  service: z.string().refine(value => Object.hasOwn(serviceOptions, value), 'Choose a service or an open brief.'),
  message: z.string().trim().min(10, 'Tell us a little more (at least 10 characters).').max(4000, 'Use up to 4,000 characters.'),
  consent: z.boolean().refine(Boolean, 'Please confirm we can contact you about this enquiry.'),
  website: z.string().max(200),
})
type Brief = z.infer<typeof brief>
const validate: Resolver<Brief> = values => {
  const result = brief.safeParse(values)
  if (result.success) return { values: result.data, errors: {} }
  const errors: FieldErrors<Brief> = {}
  for (const issue of result.error.issues) {
    const key = issue.path[0] as keyof Brief
    if (!errors[key]) errors[key] = { type: 'validation', message: issue.message }
  }
  return { values: {}, errors }
}

async function submitBrief(data: Brief) {
  const response = await axios.post('/api/enquiry.php', data, { timeout: 15000 })
  if (response.status !== 202 || response.data?.accepted !== true) {
    throw new Error('Unconfirmed submission')
  }
}

export default function Enquiry() {
  const [params] = useSearchParams()
  const requested = params.get('service') || ''
  const { register, handleSubmit, watch, formState: { errors } } = useForm<Brief>({
    resolver: validate,
    defaultValues: {
      name: '', email: '', organisation: '', message: '', consent: false, website: '',
      service: Object.hasOwn(serviceOptions, requested) ? requested : '',
    },
  })
  const values = watch()
  const send = useMutation({ mutationFn: submitBrief, retry: false })
  const hint = (key: keyof Brief) => errors[key]
    ? <span className="lc-field-error" id={'error-' + key}>{errors[key]?.message}</span>
    : null
  const props = (key: keyof Brief) => ({
    ...register(key), id: 'enquiry-' + key, 'aria-invalid': Boolean(errors[key]),
    'aria-describedby': errors[key] ? 'error-' + key : undefined,
  })
  const emailDraft = () => {
    const body = `Name: ${values.name}\r\nEmail: ${values.email}\r\nOrganisation: ${values.organisation}\r\nArea of interest: ${serviceOptions[values.service] || values.service}\r\n\r\n${values.message}`
    return 'mailto:' + recipients.join(',') + '?subject=' + encodeURIComponent('Project enquiry') + '&body=' + encodeURIComponent(body)
  }
  if (import.meta.env.VITE_CONTACT_MODE === 'email') {
    const title = Object.hasOwn(serviceOptions, requested) ? serviceOptions[requested] : 'Project enquiry'
    const body = 'Hi Sibahle and Nondumiso,\r\n\r\nOur goal is …\r\nOur audience is …\r\nOur preferred launch date is …\r\n\r\nBest regards,\r\n'
    const link = 'mailto:' + recipients.join(',') + '?subject=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(body)
    return <section className="lc-enquiry" aria-labelledby="brief-title">
      <h2 id="brief-title">Share your brief</h2>
      <p>Tell us who you want to reach, what you’d like to achieve and when you’d like to launch.</p>
      <p><a className="button" href={link}>Draft an email to Sibahle and Nondumiso ↗</a></p>
      <p>This opens a draft in your email app. Review it and press Send there.</p>
      <p>Prefer webmail? Write to <a href={'mailto:' + recipients.join(',')}>{recipients.join(' and ')}</a>.</p>
      <Link to="/privacy">How we use your information</Link>
    </section>
  }
  return <div className="lc-enquiry">
    <div role="status" aria-live="polite">
      {send.isSuccess && <div className="lc-enquiry-receipt"><h2>Thank you for your brief.</h2>
        <p>Your enquiry has been accepted for delivery to our client relations team. We’ll reply using the email address you shared.</p>
      </div>}
    </div>
    {!send.isSuccess && <form noValidate onSubmit={handleSubmit(data => send.mutate(data))}>
      <div className="row g-3 lc-fields">
        <label className="col-12 col-sm-6" htmlFor="enquiry-name">Your name<input className="form-control" {...props('name')} autoComplete="name" required maxLength={100}/>{hint('name')}</label>
        <label className="col-12 col-sm-6" htmlFor="enquiry-email">Email address<input className="form-control" {...props('email')} type="email" autoComplete="email" required maxLength={254}/>{hint('email')}</label>
        <label className="col-12 col-sm-6" htmlFor="enquiry-organisation">Organisation (optional)<input className="form-control" {...props('organisation')} autoComplete="organization" maxLength={160}/>{hint('organisation')}</label>
        <label className="col-12 col-sm-6" htmlFor="enquiry-service">Area of interest<select className="form-select" {...props('service')} required><option value="">Select a service</option>
          {Object.entries(serviceOptions).map(([slug, label]) => <option key={slug} value={slug}>{label}</option>)}
        </select>{hint('service')}</label>
      </div>
      <label htmlFor="enquiry-message">Your project brief<textarea className="form-control" {...props('message')} rows={5} required maxLength={4000} placeholder="What would you like to achieve?"/>{hint('message')}</label>
      <div hidden aria-hidden="true"><label>Website<input {...register('website')} autoComplete="off" tabIndex={-1}/></label></div>
      <label className="lc-consent" htmlFor="enquiry-consent"><input {...props('consent')} type="checkbox" required/>
        <span>I agree to Luminari Collective contacting me about this enquiry. <Link to="/privacy">Privacy notice</Link></span>
      </label>{hint('consent')}
      {send.isError && <p role="alert" className="lc-field-error">{axios.isAxiosError(send.error) && send.error.response?.status === 429
        ? 'The enquiry limit has been reached. Please try again in an hour or email our team directly.'
        : 'We couldn’t confirm delivery. Your brief is still here. Please email our team directly if you need assistance.'}
        {' '}<a href={emailDraft()}>Open your brief in an email draft</a> and send it from your email app.</p>}
      <button type="submit" disabled={send.isPending}>{send.isPending ? 'Sending your brief…' : 'Send project brief'} <span aria-hidden="true">↗</span></button>
    </form>}
  </div>
}
