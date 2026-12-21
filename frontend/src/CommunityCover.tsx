import {
  Bike, BookOpen, Camera, Clapperboard, Code2, Compass, Droplets, Flower2,
  GraduationCap, HeartHandshake, HeartPulse, Home, Languages, Lightbulb,
  Music, Orbit, Palette, PawPrint, Rocket, Sprout, Sun, Telescope, Trees,
  Trophy, Utensils, Wallet, Waves, type LucideIcon
} from 'lucide-react'
import {ProjectCover} from './ProjectCover'

const topics:[RegExp,LucideIcon][]=[
  [/\b(water|wells?|rain|drinking|irrigation)\b|पाणी|जल|தண்ணீர்|ನೀರು/,Droplets],
  [/\b(forest|trees?|reforestation|climate|environment)\b|वृक्ष|झाड/,Trees],
  [/\b(gardens?|farms?|farming|crops?|seeds?|agriculture)\b|शेती/,Sprout],
  [/\b(hospital|health\w*|medic\w*|blood|clinic|care)\b|आरोग्य/,HeartPulse],
  [/\b(dogs?|cats?|pets?|animals?|wildlife)\b|प्राणी/,PawPrint],
  [/\b(meals?|hunger|food|kitchen)\b|अन्न/,Utensils],
  [/\b(librar\w*|books?|reading|literacy)\b|पुस्तक|நூல்|ಪುಸ್ತಕ/,BookOpen],
  [/\b(schools?|educat\w*|students?|scholarships?|learning|lessons?|teaching)\b|शिक्षण|शाळा|கல்வி|ಶಿಕ್ಷಣ/,GraduationCap],
  [/\b(programming|coding|software|code|solidity|developers?|computer\w*)\b/,Code2],
  [/\b(wallets?|eth|ethereum|blockchain|crypto|web3)\b/,Wallet],
  [/\b(languages?|translat\w*|tamil|marathi|kannada)\b|मराठी|தமிழ்|ಕನ್ನಡ/,Languages],
  [/\b(film\w*|videos?|cinema)\b/,Clapperboard],
  [/\b(music\w*|songs?|concerts?)\b/,Music],
  [/\b(art\w*|paint\w*|design)\b/,Palette],
  [/\b(photo\w*|camera)\b/,Camera],
  [/\b(solar|electricity|energy)\b/,Sun],
  [/\b(cycling|bikes?|bicycles?)\b/,Bike],
  [/\b(sports?|cricket|football)\b/,Trophy],
  [/\b(housing|homes?|shelters?)\b/,Home],
  [/\b(ocean|sea|beach|rivers?)\b/,Waves],
  [/\b(science|space|astronomy)\b/,Telescope],
  [/\b(volunteer\w*|relief|support|charity)\b/,HeartHandshake]
]
const fallback=[Compass,Lightbulb,Flower2,Rocket,HeartHandshake,Orbit,Sun,Sprout]
const palettes=[
  ['#b3e5d4','#47b598','#153d39'],['#ffd2ae','#fa8954','#502719'],
  ['#cbc9ff','#9083eb','#292454'],['#f6c4d6','#e6759e','#57223f'],
  ['#badff7','#61ace4','#173859'],['#ffe49f','#f9b246','#503514'],
  ['#d8e9ac','#9bc762','#283c21']
]
function subject(s:string){return topics.find(([re])=>re.test(s))?.[1]}

export function CommunityCover({title,description}:{title:string;description:string}){
  const key=title.trim().normalize().toLowerCase()
  const detail=description.trim().normalize().toLowerCase()
  // Keep the palette still as the description changes. No uploads or stored image URLs.
  let seed=2166136261
  for(const ch of key||detail)seed=Math.imul(seed^ch.codePointAt(0)!,16777619)>>>0
  const icon=subject(key)??subject(detail)??fallback[(seed>>>8)%fallback.length]
  return <ProjectCover kind="community" artwork={{icon,palette:palettes[seed%palettes.length],reverse:!!(seed&256)}}/>
}
