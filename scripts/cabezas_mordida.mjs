// Modela cabezas de perfil con la boca abierta (SDF + shader) para «Prueba de mordida».
// Uso: node scripts/cabezas_mordida.mjs [--rapido] [--salida CARPETA] [cocodrilo|trex|megalodon…]
//  → <carpeta>/<animal>.png (1040×832, transparente) y <animal>-dientes.png (solo los colmillos de este lado)
import { createRequire } from "module";
import fs from "fs";
const require = createRequire(import.meta.url);
let pw;
try { pw = require("playwright"); } catch { pw = require("/opt/node22/lib/node_modules/playwright"); }
const NOMBRES = ["cocodrilo", "trex", "megalodon"];
const args = process.argv.slice(2);
const rapido = args.includes("--rapido");
const iS = args.indexOf("--salida");
const salida = iS >= 0 ? args[iS + 1] : "public/mordida/originales";
const pedidos = args.filter((a) => NOMBRES.includes(a));
const FS = `precision highp float;
uniform int A; uniform vec2 uRes; uniform vec2 uJit; uniform int uCapa;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
// voronoi: x = distancia al borde aproximada (escamas), y = valor de la celda
vec2 esc(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){
 vec3 g=vec3(float(x),float(y),float(z));vec3 o=.5+.38*(vec3(h3(i+g),h3(i+g+31.7),h3(i+g+73.3))-.5)*2.;float d=length(g+o-f);
 if(d<a){b=a;a=d;id=h3(i+g+5.);}else if(d<b)b=d;}return vec2(b-a,id);}
mat2 R(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float elip(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float cono(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 ba=b-a;float h=clamp(dot(p-a,ba)/dot(ba,ba),0.,1.);return length(p-a-ba*h)-mix(r1,r2,h);}
// bloque afilado redondeado entre x0 y x1; base plana en y=0, crece hacia s (+1 arriba, -1 abajo)
float hocico(vec3 p,float x0,float x1,float h0,float h1,float w0,float w1,float s,float red){
 float t=clamp((p.x-x0)/(x1-x0),0.,1.);float h=mix(h0,h1,t),w=mix(w0,w1,t);
 vec3 q=abs(vec3(p.x-(x0+x1)*.5,p.y*s-h,p.z))-vec3((x1-x0)*.5,h,w);float r=min(h,w)*red;q+=r;
 return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float AP(){return A==0?.80:(A==1?.84:.95);}         // apertura (radianes)
// fila de dientes: eje x, puntas hacia s; devuelve distancia
float fila(vec3 p,float x0,float paso,float n,float w0,float w1,float x1,float L,float r,float s,float tipo,float sem){
 float i=clamp(floor((p.x-x0)/paso+.5),0.,n-1.);float cx=x0+i*paso;float t=clamp((cx-x0)/(x1-x0),0.,1.);
 float v=.62+.75*h3(vec3(i,sem,3.));if(tipo<.5&&A==0){if(mod(i,4.)==1.)v=1.45;}
 if(A==1)v=.7+.55*sin(3.1416*clamp(t*1.05+.12,0.,1.))+.22*h3(vec3(i,sem,1.));
 if(A==2)v=.62+.5*t;
 float w=mix(w0,w1,t);vec3 q=vec3(p.x-cx,p.y*s,abs(p.z)-w);float l=L*v;float u=clamp(q.y/l,0.,1.);
 q.x+=(A==2?.10:.16)*u*u*(A==0?.6:1.);q.z+=.05*u;
 float rr=r*(.75+.25*v);float d;
 if(A==2){float an=rr*(1.-u);d=max(abs(q.x)-an,abs(q.z)-.10*(1.-.55*u));d*=.75;}
 else d=length(q.xz)-rr*pow(1.-u,.78);
 return max(d,max(-q.y-.14,q.y-l))*.8;}
vec3 jaw(vec3 p){p.xy=R(-AP())*p.xy;return p;}       // al sistema de la mandíbula inferior (sin abrir)
float gPiel,gDie,gOjo,gLen,gMem,gEnc;
float membrana(vec3 p){float an=atan(p.y,p.x),r=length(p.xy);float k=clamp(-an/AP(),0.,1.);float c=2.*k-1.;
 float R0=A==0?1.15:(A==1?1.05:1.0);float rm=R0+(A==2?1.1:1.5)*c*c*c*c+.35*c*c;
 float cu=max(p.y-.10,-(p.x*sin(AP())+p.y*cos(AP()))-.10);
 return max(max((r-rm)*.55,abs(p.z)-(A==2?.55:.34)+.12*smoothstep(rm-.6,rm,r)),max(cu,-p.x-.1));}
vec3 OJO(){return A==0?vec3(-.30,1.12,.80):(A==1?vec3(-.08,1.28,.76):vec3(1.25,.86,1.10));}
float ROJO_(){return A==0?.25:(A==1?.27:.19);}
float map(vec3 p){vec3 j=jaw(p);float ar,ab,cu;gDie=9.;
 if(A==0){
  float on=.05*sin(p.x*3.1+.6);
  ar=hocico(p-vec3(0,on,0),-.9,4.05,.62,.30,.92,.50,1.,.85);
  ar=smin(ar,elip(p-vec3(3.70,.50,0),vec3(.55,.40,.48)),.25);
  ar=smin(ar,elip(p-vec3(-.95,.50,0),vec3(1.35,.86,1.10)),.35);
  ar=smin(ar,elip(p-vec3(-.38,1.20,sign(p.z)*.60),vec3(.52,.32,.30)),.16);
  ab=hocico(j-vec3(0,.04*sin(j.x*3.1+.6),0),-1.1,3.9,.50,.26,.90,.44,-1.,.8);
  ab=smin(ab,elip(j-vec3(-.7,-.42,0),vec3(1.25,.80,1.05)),.35);
  cu=cono(p,vec3(-1.3,-.15,0),vec3(-6.5,-.95,0),1.35,2.15);
  gDie=min(fila(p-vec3(0,on+.03,0),.55,.335,10.,.74,.42,3.9,.34,.115,-1.,0.,1.),fila(j-vec3(0,.04*sin(j.x*3.1+.6)-.03,0),.42,.335,10.,.70,.36,3.75,.33,.11,1.,0.,2.));
  gLen=elip(j-vec3(1.35,.16+.10*sin(j.x*1.3),0),vec3(1.55,.20,.40));
 }else if(A==1){
  float on=.10*sin(p.x*1.25+.2);
  ar=hocico(p-vec3(0,on,0),-.9,3.60,.86,.56,.84,.50,1.,.80);
  ar=smin(ar,elip(p-vec3(-.75,.85,0),vec3(1.35,1.02,1.02)),.32);
  ar=smin(ar,elip(p-vec3(.10,1.60,sign(p.z)*.62),vec3(.66,.20,.30)),.12);
  ar=smin(ar,elip(p-vec3(1.9,1.38,0),vec3(1.55,.30,.34)),.35);
  ar=smax(ar,-(length((p-vec3(3.05,.98,sign(p.z)*.56))*vec3(1.,1.6,1.))-.13),.07);
  ar=smax(ar,-elip(p-vec3(1.15,.95,sign(p.z)*1.02),vec3(.62,.30,.28)),.2);
  ab=hocico(j-vec3(0,.10*sin(j.x*1.25+.2)*.5,0),-1.,3.25,.62,.44,.82,.44,-1.,.78);
  ab=smin(ab,elip(j-vec3(-.55,-.55,0),vec3(1.05,.78,.92)),.3);
  cu=smin(cono(p,vec3(-1.3,.55,0),vec3(-3.4,-.6,0),1.28,1.55),cono(p,vec3(-3.4,-.6,0),vec3(-6.5,-1.9,0),1.55,2.1),.5);
  gDie=min(fila(p-vec3(0,on+.05,0),.50,.36,9.,.72,.40,3.45,.50,.150,-1.,0.,1.),fila(j-vec3(0,.05*sin(j.x*1.25+.2)-.05,0),.45,.345,8.,.68,.34,3.1,.40,.130,1.,0.,2.));
  gLen=elip(j-vec3(1.2,.24+.14*sin(j.x*1.5),0),vec3(1.45,.24,.38));
 }else{
  vec3 c=p-vec3(0,.72,0);
  ar=cono(p*vec3(1,1.,1.),vec3(-6.5,.05,0),vec3(-1.2,.45,0),2.15,1.62);
  ar=smin(ar,cono(p,vec3(-1.2,.55,0),vec3(3.30,.98,0),1.55,.27),.35);
  ar=smin(ar,elip(p-vec3(1.25,1.12,sign(p.z)*.95),vec3(.55,.15,.24)),.2);
  ar=smin(ar,hocico(p-vec3(0,.04,0),-1.,3.0,.36,.24,1.26,.66,1.,.9),.22);
  ar=smax(ar,-(p.y+.02-.05*sin(p.x*2.)+3.*smoothstep(-.1,-1.4,p.x)),.10);
  ab=hocico(j,-1.3,2.75,1.02,.36,1.30,.52,-1.,.85);
  ab=smin(ab,elip(j-vec3(-1.1,-.6,0),vec3(1.6,1.25,1.45)),.5);
  cu=cono(p,vec3(-1.6,-.15,0),vec3(-6.5,-.25,0),1.62,2.2);
  gDie=min(fila(p-vec3(0,.06+.05*sin(p.x*2.),0),.34,.325,9.,1.20,.62,2.94,.60,.150,-1.,0.,1.),fila(j-vec3(0,-.05,0),.40,.30,8.,1.12,.52,2.5,.52,.138,1.,0.,2.));
  gLen=elip(j-vec3(.7,.12,0),vec3(1.2,.24,.6));
 }
 float cab=smin(ar,ab,A==2?.42:.34);cab=smin(cab,cu,.45);
 // relieve de la piel
 if(A==0){vec2 e=esc(p*mix(vec3(6.5,7.,6.5),vec3(4.2,4.8,4.2),smoothstep(-.6,-1.6,p.x)));float dor=smoothstep(.1,.7,p.y+.12*p.x+.6);cab-=.026*smoothstep(.0,.35,e.x)*(.35+.65*dor);
   float cr=smoothstep(-1.4,-2.2,p.x);float fx=fract(p.x*1.55)-.5;cab-=cr*.17*exp(-fx*fx*14.)*exp(-pow((abs(p.z)-.45)/.17,2.))*step(0.,p.y);}
 if(A==1){vec2 e=esc(p*mix(9.,6.,smoothstep(-.3,-2.,p.x)));cab-=.013*smoothstep(.0,.3,e.x);cab+=.022*sin(p.x*5.+p.y*4.+2.*fbm(p*1.5))*smoothstep(-.8,-2.,p.x);cab-=.075*fbm(p*2.4);}
 if(A==2){for(int i=0;i<5;i++){float gx=-1.95-float(i)*.40;float dx=p.x-gx+.16*(p.y-.1)*(p.y-.1)-.08*p.y;cab+=.11*exp(-pow(dx/.055,2.))*smoothstep(1.05,.75,abs(p.y+.05));}}
 gPiel=cab;gMem=membrana(p);vec3 pa=vec3(p.x,p.y,abs(p.z)),ja=vec3(j.x,j.y,abs(j.z));
 if(A==0)gEnc=min(cono(pa-vec3(0,.05*sin(p.x*3.1+.6)+.04,0),vec3(.4,0,.72),vec3(3.8,0,.42),.075,.06),cono(ja-vec3(0,.04*sin(j.x*3.1+.6)-.04,0),vec3(.3,0,.68),vec3(3.6,0,.36),.075,.06));
 else if(A==1)gEnc=min(cono(pa-vec3(0,.10*sin(p.x*1.25+.2)+.05,0),vec3(.4,0,.71),vec3(3.35,0,.40),.10,.08),cono(ja-vec3(0,.05*sin(j.x*1.25+.2)-.05,0),vec3(.35,0,.67),vec3(2.95,0,.34),.10,.08));
 else gEnc=min(cono(pa-vec3(0,.12,0),vec3(.2,0,1.18),vec3(2.85,0,.60),.13,.10),cono(ja-vec3(0,-.10,0),vec3(.3,0,1.08),vec3(2.45,0,.50),.13,.10));vec3 o=OJO();o.z*=sign(p.z)==0.?1.:sign(p.z);gOjo=length(p-o)-ROJO_();
 return min(min(min(cab,gDie),min(gOjo,gLen)),min(gMem,gEnc))*.62;}
vec3 nor(vec3 p){vec2 e=vec2(.004,0);return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}
float ao(vec3 p,vec3 n){float s=0.,w=1.;for(int i=1;i<=5;i++){float h=.09*float(i);s+=(h-map(p+n*h)/.62)*w;w*=.7;}return clamp(1.-.95*s,0.,1.);}
vec3 color(vec3 p,vec3 n,out float br,out int m){map(p);br=.18;m=0;vec3 j=jaw(p);
 float mi=min(min(min(gPiel,gDie),min(gOjo,gLen)),min(gMem,gEnc));
 if(mi==gDie){m=1;br=.7;if(A==2)return mix(vec3(.97,.96,.92),vec3(.80,.78,.72),fbm(p*vec3(9.,3.,9.)));float y=fbm(p*vec3(7.,2.,7.));return mix(vec3(.93,.86,.70),vec3(.74,.60,.40),y*.75);}
 if(mi==gOjo){m=2;br=1.;vec3 o=OJO();vec3 d=normalize(p-o);vec3 mir=normalize(vec3(.34,.02,1.));float c=acos(clamp(dot(d,mir),-1.,1.));
   if(A==2)return c<.95?vec3(.015,.015,.02):vec3(.05,.05,.06);
   vec3 ir=A==0?mix(vec3(.98,.85,.15),vec3(.45,.55,.08),smoothstep(.1,.75,c)):mix(vec3(1.,.72,.12),vec3(.80,.25,.03),smoothstep(.1,.75,c));
   vec3 l=d-mir*dot(d,mir);if(length(vec2(l.x*4.2,l.y))<.52)return vec3(.02);return c<.82?ir:vec3(.10,.07,.05);}
 if(mi==gLen){m=3;br=.5;return mix(vec3(.80,.32,.33),vec3(.62,.20,.24),fbm(p*5.));}
 if(mi==gEnc){m=3;br=.6;return (A==0?vec3(.70,.40,.34):vec3(.42,.13,.13))*(.7+.55*fbm(p*6.));}
 if(mi==gMem){m=3;br=.45;float r=length(p.xy);float pl=.5+.5*sin(r*16.+4.*fbm(p*2.));vec3 a=A==0?vec3(.80,.45,.38):vec3(.55,.13,.14),b=A==0?vec3(.42,.14,.13):vec3(.20,.03,.05);return mix(b,a,smoothstep(.5,2.,r))*(.86+.14*pl);}
 // interior de la boca: ángulo alrededor de la bisagra entre las dos mandíbulas
 float an=atan(p.y,p.x);float r=length(p.xy);float mar=(A==2?.16:.07)/max(r,.35);
 float dentro=smoothstep(mar*.2,-mar*.6,an)*smoothstep(-AP()-mar*.2,-AP()+mar*.6,an)*smoothstep(-.05,.15,p.x);
 if(A==2)dentro*=1.;
 vec3 boca=mix(vec3(.62,.16,.17),vec3(.30,.05,.07),smoothstep(1.7,.1,r));if(A==0)boca=mix(vec3(.93,.66,.55),vec3(.68,.30,.27),smoothstep(1.9,.1,r));
 vec3 c;
 if(A==0){vec2 e=esc(p*mix(vec3(6.5,7.,6.5),vec3(4.2,4.8,4.2),smoothstep(-.6,-1.6,p.x)));float f=fbm(p*1.7);c=mix(vec3(.17,.20,.09),vec3(.42,.42,.21),f+.25*(e.y-.5));
   c=mix(c,vec3(.08,.10,.05),smoothstep(.50,.62,fbm(vec3(p.x*2.1,p.y*.8,p.z*.5)+9.))*.75);float vi=smoothstep(.10,-.45,(p.x<0.4?p.y+.35+.12*p.x:min(1.,j.y+.12)));
   c=mix(c,vec3(.86,.80,.56),vi*.80);c*=mix(.5,1.,smoothstep(.0,.22,e.x));}
 else if(A==1){vec2 e=esc(p*mix(9.,6.,smoothstep(-.3,-2.,p.x)));float f=fbm(p*1.3);c=mix(vec3(.33,.17,.10),vec3(.60,.36,.20),f);
   float ra=smoothstep(.40,.56,fbm(vec3(p.x*2.6+p.y*.8,p.y*.4,p.z*.3)+3.))*smoothstep(2.6,.8,p.x)*smoothstep(-.2,.7,p.y+.25*p.x+.6);c=mix(c,vec3(.11,.06,.05),ra*.9);
   float vi=smoothstep(.1,-.55,p.x<.4?p.y+.55+.18*p.x:min(1.,j.y+.25));c=mix(c,vec3(.88,.72,.50),vi*.7);c*=mix(.66,1.,smoothstep(.0,.2,e.x))*(.92+.16*e.y);
   c=mix(c,vec3(.55,.13,.07),smoothstep(.6,.1,length((p.xy-vec2(.1,1.62))*vec2(.8,1.5)))*.7);}
 else{float lim=.18+.10*(fbm(p*2.2)-.5)*2.+.10*p.x*step(0.,p.x)+.16*smoothstep(-.4,.6,p.x);float al=p.x>-.6?min(p.y,p.y):p.y;
   c=mix(vec3(.90,.92,.92),mix(vec3(.13,.18,.25),vec3(.30,.38,.47),fbm(p*1.6)),smoothstep(lim-.13,lim+.13,al));
   c*=.93+.12*ns(p*9.);
   for(int i=0;i<5;i++){float gx=-1.95-float(i)*.40;float dx=p.x-gx+.16*(p.y-.1)*(p.y-.1)-.08*p.y;c*=1.-.80*exp(-pow(dx/.05,2.))*smoothstep(1.05,.8,abs(p.y+.05));}
   // cicatrices
   for(int i=0;i<4;i++){float k=float(i);vec2 q=R(.5+k*.18)*(p.xy-vec2(2.65-k*.22,1.12+.04*k));c=mix(c,vec3(.78,.72,.72),.75*smoothstep(.022,.008,abs(q.y))*smoothstep(.42,.30,abs(q.x)));}
   br=.35;
   float enc=smoothstep(.20,.05,abs(an)*r)*step(0.,p.x)*step(p.y,.12);boca=mix(boca,vec3(.80,.30,.30),enc*.6);}
 if(dentro>.5){m=3;br=.55;}
 c=mix(c,boca*(.8+.4*fbm(p*4.)),dentro);
 // encías
 float ej=max(exp(-pow((an*r-.10)/.10,2.)),exp(-pow(((an+AP())*r+.10)/.10,2.)))*smoothstep(.30,.55,p.x)*step(.3,r);
 c=mix(c,(A==0?vec3(.72,.42,.36):vec3(.55,.17,.17))*(.75+.5*fbm(p*7.)),.80*smoothstep(.45,.8,ej));
 // labio oscuro
 float lab=exp(-pow((an*r-.23)/.05,2.))+exp(-pow(((an+AP())*r+.23)/.05,2.));c=mix(c,vec3(.10,.05,.05),.55*lab*step(.1,p.x)*(1.-dentro*.5));
 // sombra alrededor del ojo
 vec3 o=OJO();o.z*=sign(p.z);float de=length(p-o);c*=mix(A==2?.7:.30,1.,smoothstep(ROJO_()*1.0,ROJO_()*1.55,de));
 return c;}
void main(){vec2 u=(vec2(gl_FragCoord.x,gl_FragCoord.y)+uJit)*(1040./uRes.x);
 vec2 bis=A==0?vec2(410.,832.-372.):(A==1?vec2(430.,832.-430.):vec2(520.,832.-420.));float esq=A==0?106.:(A==1?103.:118.);
 vec2 w=(u-bis)/esq;
 // cámara casi de perfil, un poco girada para que se vea el otro lado de la boca
 vec3 ro=vec3(w,9.),rd=vec3(0,0,-1.);float gy=-.30,gx=.05;ro.yz=R(gx)*ro.yz;rd.yz=R(gx)*rd.yz;ro.xz=R(gy)*ro.xz;rd.xz=R(gy)*rd.xz;
 float t=3.,mn=9.;bool hit=false;for(int i=0;i<230;i++){float d=map(ro+rd*t);mn=min(mn,d);if(d<.0012){hit=true;break;}t+=d;if(t>15.)break;}
 if(!hit){if(uCapa==1){gl_FragColor=vec4(0.);return;}float a=1.-smoothstep(.012,.020,mn);gl_FragColor=vec4(vec3(.06,.04,.04)*a,a);return;}
 vec3 p=ro+rd*t,n=nor(p);float br;int m;vec3 c=color(p,n,br,m);
 if(uCapa==1&&(m!=1||p.z<0.)){gl_FragColor=vec4(0.);return;}
 vec3 L=vec3(-.45,.85,.70);L.xz=R(gy)*L.xz;L=normalize(L);
 float dif=max(0.,dot(n,L));float sh=1.,s=.06;for(int i=0;i<34;i++){float d=map(p+L*s);sh=min(sh,8.*d/s);s+=clamp(d,.02,.25);if(s>4.)break;}sh=clamp(sh,0.,1.);
 float o=ao(p,n);float wrap=dot(n,L)*.5+.5;vec3 v=-rd;
 vec3 col=c*(vec3(1.,.96,.88)*1.25*dif*mix(.30,1.,sh)+vec3(.60,.66,.78)*.62*wrap*(.35+.65*o)+vec3(.40,.32,.26)*.28*max(0.,-n.y)*o);
 float fr=pow(1.-max(0.,dot(n,v)),3.);vec3 r=reflect(rd,n);
 col+=br*(.55*pow(max(0.,dot(r,L)),26.)*sh+.22*fr*o);
 if(m==2)col+=smoothstep(.93,.97,dot(r,normalize(vec3(-.25,.75,.6))))*.9;
 col*=mix(.45,1.,o);
 col*=mix(1.,.30,smoothstep(.40,.10,dot(n,v)));
 col=pow(clamp(col,0.,1.),vec3(.82));col=mix(vec3(dot(col,vec3(.3,.6,.1))),col,1.12);
 gl_FragColor=vec4(clamp(col,0.,1.),1.);}`;
const b = await pw.chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
for (const nombre of pedidos.length ? pedidos : NOMBRES) {
  const pag = await b.newPage();
  const capas = await pag.evaluate(({ FS, a, rapido }) => {
    const W = rapido ? 520 : 1040, H = rapido ? 416 : 832, M = rapido ? 1 : 2;
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const gl = cv.getContext("webgl", { preserveDrawingBuffer: true, premultipliedAlpha: true });
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}")); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p);
    const un = (n) => gl.getUniformLocation(p, n);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(p, "a"); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    gl.uniform1i(un("A"), a); gl.uniform2f(un("uRes"), W, H); gl.enable(gl.SCISSOR_TEST);
    return (rapido ? [0] : [0, 1]).map((capa) => {
      gl.uniform1i(un("uCapa"), capa);
      const suma = new Float32Array(W * H * 4), px = new Uint8Array(W * H * 4);
      for (let i = 0; i < M * M; i++) {
        gl.uniform2f(un("uJit"), ((i % M) + 0.5) / M - 0.5, (Math.floor(i / M) + 0.5) / M - 0.5);
        for (let y = 0; y < H; y += 64) { gl.scissor(0, y, W, 64); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish(); }
        gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); for (let k = 0; k < px.length; k++) suma[k] += px[k];
      }
      const c2 = document.createElement("canvas"); c2.width = W; c2.height = H; const g = c2.getContext("2d"), im = g.createImageData(W, H);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = ((H - 1 - y) * W + x) * 4, q = (y * W + x) * 4, al = suma[o + 3] / (M * M); for (let k = 0; k < 3; k++) im.data[q + k] = al > 0 ? (suma[o + k] / (M * M)) * (255 / al) : 0; im.data[q + 3] = al; }
      g.putImageData(im, 0, 0); return c2.toDataURL("image/png");
    });
  }, { FS, a: NOMBRES.indexOf(nombre), rapido });
  capas.forEach((d, i) => fs.writeFileSync(`${salida}/${nombre}${i ? "-dientes" : ""}.png`, Buffer.from(d.split(",")[1], "base64")));
  await pag.close(); console.log(nombre);
}
await b.close();
