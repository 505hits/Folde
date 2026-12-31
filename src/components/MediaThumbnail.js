'use client';
import {useState} from 'react';
import {mediaPosters} from '@/lib/media-posters.mjs';
import {localizedEnvelope} from '@/lib/envelope-text.mjs';
import EnvelopeText from './EnvelopeText';

// This stable component never mounts a video in the selection grids. Typing in
// the form therefore cannot restart dozens of downloads and blank their frames.
export default function MediaThumbnail({url,name,color='#eee7dc',kind='hero',language,couple}) {
 const [failed,setFailed]=useState(null);
 if(!url || url==='custom') return <span style={{display:'grid',placeItems:'center',width:'100%',height:'100%',background:color,fontSize:'1.5rem'}} aria-label={name}>＋</span>;
 const image=/^(data:image\/)|\.(png|jpe?g|webp|gif|svg)(\?|$)/i.test(url);
 const fallback=kind==='envelope'?'/images/envelope-posters/ivory.webp':'/images/hero-posters/kissing-couple.webp';
 const {poster:clean,text,initials}=localizedEnvelope(url,language,kind==='envelope'?couple:undefined);
 const src=failed===url ? fallback : clean || mediaPosters[url] || (image?url:fallback);
 const picture=<img src={src} alt={name} loading="lazy" decoding="async" onError={()=>setFailed(url)} style={{width:'100%',height:'100%',objectFit:'cover',display:'block',background:color}} />;
 if(!(text || initials) || kind!=='envelope') return picture;
 return <span style={{position:'relative',display:'block',width:'100%',height:'100%'}}>{picture}<EnvelopeText text={text} initials={initials} /></span>;
}
