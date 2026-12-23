// One-off metadata review of registered links. Never store PDFs or print source text.
import { execFileSync } from 'node:child_process'
import { spicyQuestions } from '../src/spicy-questions.ts'

const indicators = `addition subtraction division remainder consecutive positive negative integer whole powers roots factor multiple prime smaller largest smallest reciprocal sum product ratio fraction denominator decimal recurring percentage percent increase decrease compound interest value proportion directly inversely varies speed density pressure currency conversion increase decrease scale years time distance total mean median mode range frequency data scatter box distribution histogram quartile cumulative estimate average probability random counter cards events dependent independent conditional set venn possible outcomes ways combinations arrangements chance relative replacement
linear solve simultaneous quadratic equation expression simplify expand factorise form exact surd rational rationalise irrational index indices standard power sequence term arithmetic geometric constant inequality inequalities show prove proof odd even square cube cubic graph coordinate midpoint line gradient parallel perpendicular curve intercept intersection axis axes origin function inverse composite transformation translate translation rotation reflection enlargement symmetry similar congruent bearing triangle right isosceles equilateral scalene hypotenuse angle side square rectangle trapezium rhombus parallelogram quadrilateral kite pentagon hexagon octagon polygon regular area length perimeter circle circumference radius diameter chord cyclic arc sector segment tangent centre semicircle shaded unshaded volume surface cylinder prism cone sphere hemisphere pyramid cuboid diagonal cross height base vector collinear straight turns interior exterior bisect bisector bisects corresponding intercepts arithmetic fibonacci consecutive integers increase successive iteration iterative repeated discount proportion exact probability conditional sample class grouped table cumulative estimated average histogram density range modal population money tax cost price rate work workers density upper lower truncation rounded significant nearest polygons inequality sequence series nth points factorises reflection clockwise transformation gradient slope indices reciprocal power probability bag balls dice counters ratio equally random selection selected replace replaced replacement dependent common difference divisor divisible simplified factorial minimum maximum greatest least value lower upper bounds accuracy sine cosine tangent cos sin tan trigonometry radians root gradient velocity acceleration speed coordinates passes intersect touches meets cuts touching shaded factorised expanded factorization distance congruence bearing construction frustum net constant graph proportional share profit interest equation equations terms midpoint vector column parallel resultant midpoint angle polygon area squares`
const words = [...new Set(indicators.split(/\s+/))]
const marks = {degrees:'°',pi:'π',radical:'√',ineq:'[<>≤≥⩾⩽]',percent:'%', money:'£',equals:'=',ratio:'\\d\\s*:\\s*\\d',product:'×',vector:'→|⃗',theta:'θ',power2:'²',power3:'³', plusminus:'±',unit:'cm|mm|km', x:'x',y:'y'}
const report=[]
for (const {number,question} of spicyQuestions) {
  let flags:string[]=[]
  try {
    const response = await fetch(question,{signal:AbortSignal.timeout(12000)})
    if (!response.ok) throw Error('HTTP'+response.status)
    const raw=execFileSync('pdftotext',['-layout','-','-'],{input:Buffer.from(await response.arrayBuffer()),timeout:6000,stdio:['pipe','pipe','ignore']}).toString()
    const text=raw.normalize('NFKC').toLowerCase().replaceAll('ﬁ','fi')
    flags=words.filter(w=>new RegExp('\\b'+w+'(?:s|es|ed|ing)?\\b').test(text))
    for (const [name,pattern] of Object.entries(marks)) {
      const count=(raw.match(new RegExp(pattern,'gi'))||[]).length
      if(count) flags.push(name+':'+count)
    }
    flags.push('size:'+Math.floor(text.length/100))
  } catch (e) {flags.push(/^HTTP[0-9]+$/.test(e.message)? e.message : e.status?'pdf-error-'+e.status:e.name)}
  report.push(number+' '+flags.join(' '))
  if (number%5===0) console.log('::notice title=Topics::'+report.splice(0).join(' | '))
  await new Promise(resolve=>setTimeout(resolve,500))
}
