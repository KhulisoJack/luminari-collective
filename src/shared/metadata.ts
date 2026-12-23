import { services } from '../features/content/data'
export const origin='https://luminaricollective.com'
export const pages:Record<string,[string,string]>={
 '/':['Strategy, Marketing & Creative Agency','Luminari Collective brings marketing, business advisory, design and experiences together for organisations in Johannesburg, Durban and beyond.'],
 '/about':['About the Collective','Meet Sibahle Dlamini and Nondumiso Mndebele, the commercial and creative leads at Luminari Collective.'],
 '/services':['Creative & Business Services','Explore six connected services across marketing, advisory, research, digital presence, creative design and events.'],
 '/experience':['Our Experience','Explore the organisations and industries Luminari Collective works with.'],
 '/contact':['Start a Project','Discuss your project, request a quote or contact the Luminari Collective team in Johannesburg and Durban.'],
 '/privacy':['Enquiry Privacy Notice','Learn how Luminari Collective handles the information you share in a project enquiry.'],
 ...Object.fromEntries(services.map(s=>['/services/'+s.slug,[s.title,s.summary]]))
}
export function meta(path:string){const route=path.replace(/\/+$/,'')||'/';const entry=pages[route];return {title:(entry?.[0]??'Page not found')+' | Luminari Collective',description:entry?.[1]??'Find your way back to Luminari Collective.',url:origin+(route==='/'?'/':route+'/'),valid:Boolean(entry)}}
