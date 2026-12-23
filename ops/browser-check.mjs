import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
const origin = process.env.QA_ORIGIN
assert(origin, 'Set QA_ORIGIN to a local or staging release')
const xml = await readFile(new URL('../dist/sitemap.xml', import.meta.url), 'utf8')
const routes = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname)
assert(routes.length >= 11)
assert(routes.includes('/experience/'), 'Experience page is missing from the sitemap')
const browser = await chromium.launch({executablePath:process.env.CHROME_PATH || '/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']})
const failures = []
try {
  for(const width of [320,390,1024,1145,1440]){
    const page = await browser.newPage({viewport:{width,height:900},hasTouch:width<600})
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
    for (const path of ['/','/about/','/experience/']) {
      await page.goto(new URL(path,origin).href)
      const audienceCards=page.locator('.lc-audience-grid > li')
      assert.equal(await audienceCards.count(),5,`Audience cards on ${path}`)
      const cards=await audienceCards.evaluateAll(items=>items.map(item=>{
        const rect=item.getBoundingClientRect()
        const heading=item.querySelector('h3')
        return {x:Math.round(rect.x),y:Math.round(rect.y),fits:heading.scrollWidth<=heading.clientWidth}
      }))
      assert(cards.every(card=>card.fits),`Audience text overflow on ${path} at ${width}px`)
      assert.equal(cards[0].y===cards[1].y,width>=576,`Audience columns on ${path} at ${width}px`)
      if(width>=992) assert(cards[0].y===cards[2].y&&cards[3].y===cards[4].y,`Audience layout on ${path} at ${width}px`)
      if(path==='/about/'){
        const visionPhoto=page.locator('.lc-vision img')
        const teamPhoto=page.locator('.lc-team-photo')
        assert.equal(await visionPhoto.getAttribute('src'),'/brand/vision-room.webp')
        assert.equal(await teamPhoto.getAttribute('src'),'/brand/collective-portrait.webp')
        const visionBox=await visionPhoto.boundingBox()
        const visionText=await page.locator('.lc-vision-copy').boundingBox()
        const teamBox=await teamPhoto.boundingBox()
        const teamText=await page.locator('.lc-team-copy').boundingBox()
        assert(width>=768?visionBox.x+visionBox.width<=visionText.x+1:visionBox.y+visionBox.height<=visionText.y+1,`Vision photo placement at ${width}px`)
        assert(width>=992?teamBox.x+teamBox.width<=teamText.x+1:teamBox.y+teamBox.height<=teamText.y+1,`Team photo placement at ${width}px`)
      }
      if(path==='/experience/'){
        const sectors=page.locator('.lc-industry-grid > li')
        assert.equal(await sectors.count(),7)
        const positions=await sectors.evaluateAll(items=>items.map(item=>Math.round(item.getBoundingClientRect().top)))
        assert.equal(positions.filter(top=>top===positions[0]).length,width>=992?4:width>=576?2:1,`Industry columns at ${width}px`)
        const clientImages=page.locator('.lc-industry-logos img')
        assert.equal(await clientImages.count(),8)
        for(const image of await clientImages.all()){
          await image.scrollIntoViewIfNeeded()
          await image.evaluate(img=>img.decode())
          assert(await image.evaluate(img=>{
            const imageRect=img.getBoundingClientRect()
            const tileRect=img.parentElement.getBoundingClientRect()
            return imageRect.left>=tileRect.left-1&&imageRect.right<=tileRect.right+1&&imageRect.top>=tileRect.top-1&&imageRect.bottom<=tileRect.bottom+1&&Math.abs(imageRect.width/imageRect.height-img.naturalWidth/img.naturalHeight)<0.02
          }),`Client logo fit at ${width}px`)
        }
      }
    }
    await page.goto(new URL('/',origin).href)
    await page.getByRole('button',{name:'Next banner image'}).click()
    assert.equal(await page.locator('.hero-art img').getAttribute('src'),'/brand/collective-team.webp')
    const logos=page.getByRole('list',{name:'Client logos'})
    assert.equal(await logos.locator('img').count(),8)
    const marquee=page.locator('marquee.lc-client-marquee')
    await marquee.scrollIntoViewIfNeeded()
    await page.mouse.move(2,2)
    const before=await logos.locator('li').first().evaluate(element=>element.getBoundingClientRect().x)
    await page.waitForTimeout(500)
    const after=await logos.locator('li').first().evaluate(element=>element.getBoundingClientRect().x)
    assert(Math.abs(after-before)>1, 'Client logos are not moving')
    await page.getByRole('button',{name:'Pause client logos'}).click()
    const staticLogos=page.locator('.lc-client-static')
    assert.equal(await staticLogos.count(),1)
    assert(await staticLogos.evaluate(element=>element.scrollWidth>element.clientWidth))
    for (const image of await staticLogos.locator('img').all()) {
      await image.scrollIntoViewIfNeeded()
      await image.evaluate(img=>img.decode())
      const bounds=await image.evaluate(img=>{
        const imageRect=img.getBoundingClientRect()
        const tileRect=img.parentElement.getBoundingClientRect()
        return {imageRatio:imageRect.width/imageRect.height,naturalRatio:img.naturalWidth/img.naturalHeight,
          contained:imageRect.left>=tileRect.left-1&&imageRect.right<=tileRect.right+1&&imageRect.top>=tileRect.top-1&&imageRect.bottom<=tileRect.bottom+1}
      })
      assert(bounds.contained, 'Logo extends outside its tile')
      assert(Math.abs(bounds.imageRatio-bounds.naturalRatio)<0.02, 'Logo aspect ratio is distorted')
    }
    await page.getByRole('button',{name:'Play client logos'}).click()
    assert.equal(await marquee.count(),1)
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.getByRole('button',{name:'Play client logos'}).waitFor()
    assert.equal(await staticLogos.count(),1)
    await page.getByRole('button',{name:'Play client logos'}).click()
    assert.equal(await marquee.count(),1)
    const card=page.locator('.caps-grid .cap').first()
    await card.focus()
    await page.waitForFunction(()=>getComputedStyle(document.querySelector('.cap-details')).opacity==='1')
    assert.equal(await card.getAttribute('href'),'/services/integrated-marketing')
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
    const photo=page.locator('.contact-photo')
    assert.equal(await photo.getAttribute('src'),'/brand/collective-team.webp')
    const photoBox=await photo.boundingBox()
    const introBox=await page.locator('.contact-copy').boundingBox()
    const formBox=await page.locator('.lc-enquiry').boundingBox()
    if(width>=992){
      assert(photoBox.x+photoBox.width<=introBox.x, 'Contact photo should sit to the left of the intro')
      assert(introBox.x+introBox.width<=formBox.x, 'Contact form should sit to the right of the intro')
    }else{
      assert(photoBox.y+photoBox.height<=introBox.y+1, 'Contact photo should precede the intro on narrow screens')
    }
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
    await page.getByLabel('Your project brief').fill('Updated synthetic local delivery check.')
    const draft = await page.getByRole('link',{name:'Open your brief in an email draft'}).getAttribute('href')
    assert.equal(draft.split('?')[0],'mailto:dlamini.sibahle@luminaricollective.com,mndebele.nondumiso@luminaricollective.com')
    assert(decodeURIComponent(draft).includes('Updated synthetic local delivery check.'))
    status=202
    await page.getByRole('button',{name:/send project brief/i}).click()
    await page.getByRole('heading',{name:/thank you for your brief/i}).waitFor()
    await page.close()
    console.log(width+'px slideshows and service-to-brief validation, failure and acceptance pass')
  }
  for (const width of [575,576,767,768,991,992]) {
    const page=await browser.newPage({viewport:{width,height:900}})
    await page.goto(new URL('/experience/',origin).href)
    const positions=await page.locator('.lc-audience-grid > li').evaluateAll(items=>items.map(item=>Math.round(item.getBoundingClientRect().top)))
    assert.equal(positions.filter(top=>top===positions[0]).length,width>=992?3:width>=576?2:1,`Audience columns at ${width}px`)
    assert((await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth))<=1,`Audience overflow at ${width}px`)
    await page.goto(new URL('/about/',origin).href)
    const visionPhoto=await page.locator('.lc-vision img').boundingBox()
    const visionText=await page.locator('.lc-vision-copy').boundingBox()
    const teamPhoto=await page.locator('.lc-team-photo').boundingBox()
    const teamText=await page.locator('.lc-team-copy').boundingBox()
    assert(width>=768?visionPhoto.x+visionPhoto.width<=visionText.x+1:visionPhoto.y+visionPhoto.height<=visionText.y+1,`Vision breakpoint at ${width}px`)
    assert(width>=992?teamPhoto.x+teamPhoto.width<=teamText.x+1:teamPhoto.y+teamPhoto.height<=teamText.y+1,`Team breakpoint at ${width}px`)
    await page.close()
  }
  for (const width of [320,768,1024,1440]) {
    const page=await browser.newPage({viewport:{width,height:900}})
    await page.goto(new URL('/services/',origin).href)
    const cards=page.locator('.lc-service-grid .lc-service')
    assert.equal(await cards.count(),6)
    const positions=await cards.evaluateAll(elements=>elements.map(element=>Math.round(element.getBoundingClientRect().top)))
    assert.equal(positions.filter(top=>top===positions[0]).length,width>=1200?3:width>=768?2:1,`Service columns at ${width}px`)
    await cards.first().focus()
    assert.equal(await cards.first().getAttribute('href'),'/services/integrated-marketing')
    assert(await cards.first().getByText('Explore service').isVisible())
    await page.close()
  }
  console.log('Responsive Bootstrap service grid and keyboard focus pass')
} finally {await browser.close()}
if(failures.length){console.error(failures);process.exitCode=1}
