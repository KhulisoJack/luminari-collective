import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
const origin = process.env.QA_ORIGIN
assert(origin, 'Set QA_ORIGIN to a local or staging release')
const xml = await readFile(new URL('../dist/sitemap.xml', import.meta.url), 'utf8')
const routes = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname)
assert(routes.length >= 11)
const browser = await chromium.launch({executablePath:process.env.CHROME_PATH || '/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']})
const failures = []
try {
  for(const width of [320,390,1440]){
    const page = await browser.newPage({viewport:{width,height:900}})
    page.on('pageerror',error=>failures.push(error.message))
    const titles = new Set()
    for(const path of routes){
      const resp = await page.goto(new URL(path,origin).href)
      assert.equal(resp.status(),200,path)
      assert.equal(await page.locator('h1').count(),1,path)
      assert(await page.locator('main').isVisible(),path)
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
      if(overflow>1){
        const elements=await page.evaluate(()=>[...document.querySelectorAll('main *,header *,footer *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,8).map(e=>e.className||e.tagName))
        failures.push(JSON.stringify({path,width,overflow,elements}))
      }
      const title=await page.title()
      if(titles.has(title))failures.push('Duplicate title '+title)
      titles.add(title)
      const broken=await page.locator('img').evaluateAll(img=>img.filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src))
      if(broken.length)failures.push('Broken images: '+broken.join(','))
    }
    console.log(width+'px '+routes.length+' direct route checks')
    await page.goto(new URL('/',origin).href)
    if(width<600){
      const menu=page.getByRole('button',{name:/menu|navigation/i}).first()
      await menu.click()
      const nav=page.locator('header a[href*="services"]:visible').first()
      await nav.click()
      assert.match(new URL(page.url()).pathname,/services/)
    }
    await page.goto(new URL('/services/business-advisory/',origin).href)
    const cta=page.locator('main a[href*="service=business-advisory"]').first()
    await cta.click()
    await page.locator('select').waitFor()
    assert.equal(await page.locator('select').inputValue(),'business-advisory')
    await page.getByRole('button',{name:/send project brief/i}).click()
    assert(await page.locator('[aria-invalid=true]').count()>=4)
    await page.getByLabel('Your name').fill('Local QA')
    await page.getByLabel('Email address').fill('qa@example.test')
    await page.getByLabel('Your project brief').fill('Synthetic local delivery check.')
    await page.locator('input[type=checkbox]').check()
    let status=503
    await page.route('**/api/enquiry.php',route=>route.fulfill({status,contentType:'application/json',body:JSON.stringify({accepted:status===202})}))
    await page.getByRole('button',{name:/send project brief/i}).click()
    await page.getByRole('alert').waitFor()
    assert.equal(await page.getByLabel('Your name').inputValue(),'Local QA')
    status=202
    await page.getByRole('button',{name:/send project brief/i}).click()
    await page.getByRole('heading',{name:/thank you for your brief/i}).waitFor()
    await page.close()
    console.log(width+'px service-to-brief validation, failure and acceptance pass')
  }
} finally {await browser.close()}
if(failures.length){console.error(failures);process.exitCode=1}
