import type {LucideIcon} from 'lucide-react';
import {useId} from 'react';

export function ProjectCover({kind,artwork}:{kind:string;artwork?:{icon:LucideIcon;palette:string[];reverse:boolean}}) {
  const id=useId().replace(/:/g,'');
  const film=kind==='video';
  const Icon=artwork?.icon;
  const ink=artwork?.palette[2]??(film?'#482410':'#25205b');
  const paper=film?'#fff2d7':'#fcf9ee';
  const tone=artwork?.palette[1]??(film?'#f68b45':'#8982f2');
  return <svg className="cover" aria-hidden="true" viewBox="0 0 540 194" width="540" height="194"
    preserveAspectRatio="xMidYMid slice" fill="none" stroke={ink} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
    <defs>
      <pattern id={id+'dots'} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
        <circle cx="2" cy="2" r="1" stroke="none" fill={ink}/>
      </pattern>
      <pattern id={id+'lines'} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
        <path d="M0 0V4" strokeWidth="2.6"/>
      </pattern>
    </defs>
    <rect width="540" height="194" fill={artwork?.palette[0]??(film?'#ffd09d':'#c9c8ff')} stroke="none"/>
    <g transform={film||artwork?.reverse?'translate(540 0) scale(-1 1)':undefined}>
      <circle cx="104" cy="191" r="126" stroke="none" fill={'url(#'+id+'dots)'} opacity=".25"/>
      <circle cx="422" cy="18" r="88" fill={'url(#'+id+'dots)'} opacity=".24" stroke="none"/>
      <path d="M-9 138 Q68 204 163 155 T370 129 T557 90" strokeWidth="1" opacity=".52" strokeDasharray="5 5"/>
      <g fill={ink} stroke="none">
        <path d="M132 37Q131 53 116 54Q131 55 132 71Q134 55 149 54Q134 52 132 37M404 115Q403 136 383 137Q403 139 404 159Q405 139 425 137Q405 136 404 115M155 27Q155 34 148 35Q155 35 155 43Q156 35 163 35Q156 34 155 27"/>
        <circle cx="112" cy="99" r="3"/><circle cx="433" cy="106" r="3"/>
      </g>
    </g>
    {Icon?<g transform={'rotate('+(artwork?.reverse?7:-7)+' 270 97)'}>
      <rect x="185" y="42" width="174" height="118" rx="12" transform="rotate(15 270 97)" fill={ink}/>
      <rect x="180" y="36" width="174" height="118" rx="12" transform="rotate(15 270 97)" fill={tone}/>
      <rect x="196" y="35" width="150" height="132" rx="14" fill={'url(#'+id+'lines)'}/>
      <rect x="191" y="29" width="150" height="132" rx="14" fill={paper}/>
      <circle cx="266" cy="95" r="51" fill={tone}/>
      <circle cx="266" cy="95" r="44" fill={paper} strokeWidth="1.5"/>
      <Icon x="235" y="64" size={62} strokeWidth={1.6} color={ink}/>
      <path d="M180 39l-13 -8m22 1l-6 -14m-8 33l-14 -1M358 145l12 7m-22 3l6 13" strokeWidth="3"/>
    </g>:film?<g transform="rotate(6 267 96)">
      <rect x="205" y="33" width="156" height="124" rx="10" fill={ink}/>
      <rect x="199" y="27" width="156" height="124" rx="10" fill={paper}/>
      <path d="M200 48H354"/>
      {[211,220,229].map(x=><circle key={x} cx={x} cy="38" r="2" fill={ink}/>)}
      <path d="M302 36H342M310 61H340M307 70H331M321 79H339M322 88H342"/>
      <g transform="rotate(-14 242 106)">
        <rect x="174" y="60" width="148" height="103" rx="8" fill={'url(#'+id+'lines)'}/>
        <rect x="169" y="54" width="148" height="103" rx="8" fill={tone}/>
        <rect x="176" y="61" width="134" height="71" rx="4" fill={ink}/>
        <path d="M196 83L185 96L196 109M290 83L301 96L290 109" stroke={tone} strokeWidth="3"/>
        <circle cx="243" cy="96" r="26" fill={paper}/>
        <path d="M236 83L255 96L236 109Z" fill={tone}/>
        <path d="M181 144H305"/><circle cx="224" cy="144" r="4" fill={paper}/>
      </g>
      <path d="M362 18l8 -12M371 27l16 -6M375 38l12 2" strokeWidth="3"/>
    </g>:<g transform="rotate(-8 270 99)">
      <path d="M168 67Q225 52 268 78Q315 55 365 70L365 159Q320 148 276 166Q268 172 259 166Q219 146 168 157Z" fill={ink}/>
      <path d="M173 61Q225 52 268 76Q311 51 360 61V151Q315 140 268 162Q227 140 173 150Z" fill={paper}/>
      <path d="M177 60L177 145Q230 137 268 160Q315 137 356 146V62" fill={'url(#'+id+'lines)'}/>
      <path d="M183 50Q228 45 268 72Q307 44 350 50V140Q309 132 268 159Q226 132 183 140Z" fill={paper}/>
      <path d="M268 72V158M263 73V151M273 73V151" strokeWidth="1.35"/>
      <path d="M197 64Q220 63 246 76V96Q220 84 197 84Z" fill={tone}/>
      {[94,102,110,118].map(y=><path key={y} d={'M197 '+y+'q26 0 52 13'} strokeWidth="1.7"/>)}
      {[81,89,97,105,113,121].map(y=><path key={y} d={'M286 '+y+'q24 -14 51 -14'} strokeWidth="1.7"/>)}
      <path d="M310 53L310 103L319 93L327 99V50Z" fill={tone}/>
      <g transform="rotate(13 262 43)">
        <path d="M232 17H283Q297 17 297 31V46Q297 59 282 59H267L252 71V59H232Q219 59 219 45V31Q219 17 232 17Z" fill={ink}/>
        <path d="M236 36H278M236 44H260M236 28H270" stroke={paper} strokeWidth="3"/>
      </g>
      <path d="M205 37l-10 -9M201 46l-15 -3M215 30l-4 -12" strokeWidth="3"/>
    </g>}
  </svg>;
}
