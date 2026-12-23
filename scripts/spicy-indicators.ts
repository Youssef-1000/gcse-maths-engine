// One-off metadata review of registered links. Never store PDFs or print source text.
import { execFileSync } from 'node:child_process'
import { spicyQuestions } from '../src/spicy-questions.ts'

const indicators = `calculate find simplify value evaluate determine work solve show prove verify explain exact possible smallest largest order operations number missing brackets insert correct false true statement mathematical algorithm operation result answer expression equation positive negative integer rational fraction decimal terminating recurring index indices powers base law surd standard factor factorised expanded numerator denominator sum product divisible even odd proof multiple remainder integer repeated geometric prime sequence term successive difference linear square triangle root cubic quadratic machine input output function inverse composite inequality ratio simplified simplified solving algebraically simplify simplified simplify given graph coordinates proportional quantities sequence table proportion share ratio similar volume scale congruent shape length surface area angle bearing speed time distance circle line midpoint segment point gradient straight tangent vector parallel column vector magnitude form combination probability tree outcomes replaced replacement given conditional independent fair random equally likely pick picked remove removed take taken throws coins probability balls counters cards two three spinner dice die workers machine days hours rate price money litres filling fill tank change increase decrease cos sin tan sine cosine tangent degrees approximation nearest round upper lower minimum maximum bounds truncation significant pattern constant perimeter cross section`
const words = [...new Set(indicators.split(/\s+/))]
const marks = {degrees:'°',pi:'π',radical:'√',ineq:'[<>≤≥⩾⩽]',percent:'%', money:'£',equals:'=',ratio:'\\d\\s*:\\s*\\d',product:'×',vector:'→|⃗',theta:'θ',power2:'²',power3:'³', plusminus:'±',unit:'cm|mm|km', x:'x',y:'y'}
const report=[]
for (const {number,question} of spicyQuestions) {
  let flags:string[]=[]
  if(![1,5,15,16,17,21,28,32,40,49,50].includes(number)) continue
  try {
    const response = await fetch(question,{signal:AbortSignal.timeout(12000)})
    if (!response.ok) {
      const header=await fetch(question,{method:'HEAD',signal:AbortSignal.timeout(12000)})
      flags.push('HEAD'+header.status)
      throw Error('HTTP'+response.status)
    }
    const input=Buffer.from(await response.arrayBuffer())
    const raw=execFileSync('pdftotext',['-layout','-','-'],{input,timeout:6000,stdio:['pipe','pipe','ignore']}).toString()
    const text=raw.normalize('NFKC').toLowerCase().replaceAll('ﬁ','fi')
    flags=words.filter(w=>new RegExp('\\b'+w+'(?:s|es|ed|ing)?\\b').test(text))
    for (const [name,pattern] of Object.entries(marks)) {
      const count=(raw.match(new RegExp(pattern,'gi'))||[]).length
      if(count) flags.push(name+':'+count)
    }
    const maths=text.replaceAll(/\b\w{3,}\b/g,' ')
    for(const [tag,re] of Object.entries({
      degrees:/°/g,subtraction:/−|–|-/g,plus:/\+/g,division:/÷|⁄|\//g,decimals:/\d\.\d/g,
      multiplication:/×/g,bracket:/\(/g, equality:/=/g, root:/√|∛|∜/g,
      algebra:/\d\s*[a-z]\b/g, xSquared:/x\s*2\b/g, nSquared:/n\s*2\b/g,
      varTerms:/\b[a-z]\s*[+\-−]\s*[a-z0-9]/g, composite:/[fg]\s*[fg]\s*\(/g,
      function:/[fg]\s*\(/g, ratio:/[a-z0-9] *: *[a-z0-9]/g,
      negativePower:/\w\s*−\s*\d/g, relational:/≤|≥|<|>/g, bold:/[𝐚-𝐳]/gu,
      vectors:/[A-Z]{2}\s*=\s*\d?\s*[a-z𝐚-𝐳]/gu, protractor:/\b[0-9]{3}°/g,
      fractionBar:/[―─]/gu, geometric:/\b[A-Z]{2,3}\b/g
    })){
      const matches=[...raw.normalize('NFKC').matchAll(re)]
      if(matches.length)flags.push(tag+':'+matches.length)
    }
    for(const [tag,re] of Object.entries({arrow:/→|⃗|⟶|⇀|⇾/gu, mathsBold:/[𝐀-𝐳]/gu, powers:/[⁰¹²³⁴⁵⁶⁷⁸⁹]/gu, function:/𝑓|𝑔/gu})){
      const matches=[...raw.matchAll(re)]
      if(matches.length)flags.push(tag+':'+matches.length)
    }
    const tokens=execFileSync('pdftotext',['-bbox','-','-'],{input,timeout:5000,stdio:['pipe','pipe','ignore']}).toString()
    const boxes=[...tokens.matchAll(/<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)<\/word>/g)].map(m=>({x:+m[1],y:+m[2],x2:+m[3],y2:+m[4],text:m[5].normalize('NFKC')}))
    const lines=raw.normalize('NFKC')
    const checks={
      exactTrig:/\b(?:0|30|45|60|90|180|270|360)\s*°/, order:/order/i, ascending:/ascending|descending|increasing order/i, missing:/missing/i, repeated:/recurr/i,
      power:/power|exponent|indice/i, roots:/√|root/i, fractions:/fraction/i,
      rotation:/turn(s)?\b|rotation/i, combine:/simplif|collect|combine/i, volume:/volume|capacity|litres/i,
      xplus:/x\s*\+/, xminus:/x\s*[−-]/, bracketProduct:/\)\s*\(/,
      variableInBracket:/\([^()\n]*[a-z][^()\n]*\)/,substitute:/when|substitut/i,
      ratio:/[0-9a-z]\s*:\s*[0-9a-z]/,nPower:/\bn\s*2/, xy:/[xy]\s*[xy]/, both:/both/i, each:/each/i, equal:/equal/i,
      nth:/nth|n\s*th\b/i, quadr:/quadrat/i, arithmetic:/arithmet/i, linear:/linear/i, growth:/growth|increase/i, consecutive:/consecutive/i,
      quadraticForm:/x\s*2\s*[+\-−]/, function:/\b[gf]\s*\(/, tree:/without|replaced|not returned|not replace|remaining|second|twice|another/i
    }
    for(const [tag,re] of Object.entries(checks))if(re.test(lines))flags.push(tag)
    const math=boxes.filter(b=>/^[0-9a-z()+−÷=]+$/.test(b.text)&&b.text.length<7)
    const small=math.filter(b=>b.y2-b.y<10)
    if(small.length)flags.push('small-text:'+small.length)
    const isPower=(a,b)=>Math.abs(a.x2-b.x)<3&&b.y<a.y-1&&a.y-b.y<10&&b.y2-b.y<(a.y2-a.y)*0.92
    const powers=math.filter(a=>math.some(b=>isPower(a,b)))
    if(powers.length)flags.push('powers:'+powers.length)
    for(const [key,re] of Object.entries({baseX:/x$/,baseN:/n$/,baseNumber:/\d$/,baseBracket:/\)$/}))if(powers.some(a=>re.test(a.text)))flags.push(key)
    const stacked=math.filter(a=>math.some(b=>Math.abs((a.x+a.x2)-(b.x+b.x2))<9&&b.y-a.y>9&&b.y-a.y<19))
    if(stacked.length)flags.push('stacked:'+stacked.length)
    const vector=boxes.filter(a=>/^[A-Z]{2}$/.test(a.text)&&boxes.some(b=>Math.abs((a.x+a.x2)-(b.x+b.x2))<9&&a.y-b.y>0&&a.y-b.y<11))
    if(vector.length)flags.push('vector-top:'+vector.length)
    flags.push('size:'+Math.floor(text.length/100))
  } catch (e) {flags.push(/^HTTP[0-9]+$/.test(e.message)? e.message : e.status?'pdf-error-'+e.status:e.name)}
  report.push(number+' '+flags.join(' '))
  if (report.length===4 || number===50) console.log('::notice title=Topics::'+report.splice(0).join(' | '))
  await new Promise(resolve=>setTimeout(resolve,950))
}
