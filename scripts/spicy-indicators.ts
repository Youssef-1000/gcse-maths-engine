// One-off metadata review of registered links. Never store PDFs or print source text.
import { execFileSync } from 'node:child_process'
import { spicyQuestions } from '../src/spicy-questions.ts'

const indicators = `geometric progression progression common ratio nth consecutive sequence series numbers pattern tax bank saving rate deposit distance train average journey probability replacement replaced returns given bags tree possible deformed dimensions proportion graph axes rotated enlarged enlargement transformation quadratic integer boundary limit bound bounds truncated upper lower least greatest minimum maximum rounded nearest error inequality exact equivalent irrational rational radical laws indices index power share direct inverse formula equation length area proof vectors vector column speed gradient theorem pythagoras surds algebraically prove simplify perpendicular bisector prism volume rounded cross section percentage change triangle isosceles sine cosine index sum simultaneous times workers hours day chemical mixture difference probability odds permutations fair dice probability conditional event events addition subtraction division remainder consecutive positive negative integer whole powers roots factor multiple prime smaller largest smallest reciprocal sum product ratio fraction denominator decimal recurring percentage percent increase decrease compound interest value proportion directly inversely varies speed density pressure currency conversion increase decrease scale years time distance total mean median mode range frequency data scatter box distribution histogram quartile cumulative estimate average probability random counter cards events dependent independent conditional set venn possible outcomes ways combinations arrangements chance relative replacement
linear solve simultaneous quadratic equation expression simplify expand factorise form exact surd rational rationalise irrational index indices standard power sequence term arithmetic geometric constant inequality inequalities show prove proof odd even square cube cubic graph coordinate midpoint line gradient parallel perpendicular curve intercept intersection axis axes origin function inverse composite transformation translate translation rotation reflection enlargement symmetry similar congruent bearing triangle right isosceles equilateral scalene hypotenuse angle side square rectangle trapezium rhombus parallelogram quadrilateral kite pentagon hexagon octagon polygon regular area length perimeter circle circumference radius diameter chord cyclic arc sector segment tangent centre semicircle shaded unshaded volume surface cylinder prism cone sphere hemisphere pyramid cuboid diagonal cross height base vector collinear straight turns interior exterior bisect bisector bisects corresponding intercepts arithmetic fibonacci consecutive integers increase successive iteration iterative repeated discount proportion exact probability conditional sample class grouped table cumulative estimated average histogram density range modal population money tax cost price rate work workers density upper lower truncation rounded significant nearest polygons inequality sequence series nth points factorises reflection clockwise transformation gradient slope indices reciprocal power probability bag balls dice counters ratio equally random selection selected replace replaced replacement dependent common difference divisor divisible simplified factorial minimum maximum greatest least value lower upper bounds accuracy sine cosine tangent cos sin tan trigonometry radians root gradient velocity acceleration speed coordinates passes intersect touches meets cuts touching shaded factorised expanded factorization distance congruence bearing construction frustum net constant graph proportional share profit interest equation equations terms midpoint vector column parallel resultant midpoint angle polygon area squares`
const words = [...new Set(indicators.split(/\s+/))]
const marks = {degrees:'°',pi:'π',radical:'√',ineq:'[<>≤≥⩾⩽]',percent:'%', money:'£',equals:'=',ratio:'\\d\\s*:\\s*\\d',product:'×',vector:'→|⃗',theta:'θ',power2:'²',power3:'³', plusminus:'±',unit:'cm|mm|km', x:'x',y:'y'}
const report=[]
for (const {number,question} of spicyQuestions) {
  let flags:string[]=[]
  if(![1,2,3,4,5,6,10,13,24,27,28,29,40,42,44,48,50,14,15,16,17,23,25,30,31,32,35,36,37,41,43,45,49].includes(number)) continue
  try {
    const response = await fetch(question,{signal:AbortSignal.timeout(12000)})
    if (!response.ok) {
      const header=await fetch(question,{method:'HEAD',signal:AbortSignal.timeout(12000)})
      flags.push('HEAD'+header.status)
      throw Error('HTTP'+response.status)
    }
    const raw=execFileSync('pdftotext',['-layout','-','-'],{input:Buffer.from(await response.arrayBuffer()),timeout:6000,stdio:['pipe','pipe','ignore']}).toString()
    const text=raw.normalize('NFKC').toLowerCase().replaceAll('ﬁ','fi')
    flags=words.filter(w=>new RegExp('\\b'+w+'(?:s|es|ed|ing)?\\b').test(text))
    for (const [name,pattern] of Object.entries(marks)) {
      const count=(raw.match(new RegExp(pattern,'gi'))||[]).length
      if(count) flags.push(name+':'+count)
    }
    const maths=text.replaceAll(/\b\w{3,}\b/g,' ')
    for (const [tag, re] of Object.entries({variable:/\b[a-z]\b/g,algebra:/\d[a-z]\b/g,exponent:/[a-z] *[23](?!\d)/g,root:/√|surd/g,circle:/π/g,negative:/−/g,fraction:/÷|⁄/g,inequality:/[<>≤≥⩾⩽]/g,bracket:/\(/g,plus:/\+/g,percent:/%/g,times:/×/g,parallel:/∥/g,angles:/°/g,arrow:/→|⃗/g,functions:/[fg] *\(/g,ratio:/[a-z0-9] *: *[a-z0-9]/g, money:/£/g, variableX:/\bx\b/g,variableY:/\by\b/g,variableN:/\bn\b/g})){
      const n=(maths.match(re)||[]).length
      if(n)flags.push(tag+':'+n)
    }
    flags.push('size:'+Math.floor(text.length/100))
  } catch (e) {flags.push(/^HTTP[0-9]+$/.test(e.message)? e.message : e.status?'pdf-error-'+e.status:e.name)}
  report.push(number+' '+flags.join(' '))
  if (report.length===4 || number===50) console.log('::notice title=Topics::'+report.splice(0).join(' | '))
  await new Promise(resolve=>setTimeout(resolve,950))
}
