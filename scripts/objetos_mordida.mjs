// Dibuja los objetos de «Prueba de mordida» con un shader (SDF) y los guarda como PNG transparentes.
// Uso: node scripts/objetos_mordida.mjs [nombre…]  →  public/mordida/obj-<nombre>.png
import { createRequire } from "module";
import fs from "fs";
const require = createRequire(import.meta.url);
let pw;
try { pw = require("playwright"); } catch { pw = require("/opt/node22/lib/node_modules/playwright"); }
const NOMBRES = ["lata", "nuez", "sandia", "calabaza", "coco", "ladrillo", "meteorito", "huevo", "bolos", "coche", "hormigon"];
const pedidos = process.argv.slice(2).length ? process.argv.slice(2) : NOMBRES;
const FS = `precision highp float;
uniform int uObj; uniform float uRes; uniform vec2 uJit;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
// voronoi: distancia al punto más cercano
float vor(vec3 p){vec3 i=floor(p),f=fract(p);float d=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){
 vec3 g=vec3(float(x),float(y),float(z));vec3 o=vec3(h3(i+g),h3(i+g+31.7),h3(i+g+73.3));d=min(d,length(g+o-f));}return d;}
mat2 R(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
vec3 loc(vec3 p){
 if(uObj==0){p.xy=R(.10)*p.xy;p.xz=R(.42)*p.xz;}
 if(uObj==1){p.xy=R(.18)*p.xy;p.xz=R(.5)*p.xz;}
 if(uObj==2){p.xy=R(.12)*p.xy;p.yz=R(-.25)*p.yz;}
 if(uObj==3){p.yz=R(-.36)*p.yz;}
 if(uObj==4){p.xy=R(.25)*p.xy;p.xz=R(.8)*p.xz;}
 if(uObj==5){p.yz=R(.6)*p.yz;p.xz=R(.38)*p.xz;}
 if(uObj==6){p.xy=R(-.15)*p.xy;}
 if(uObj==7){p.xy=R(.28)*p.xy;}
 if(uObj==8){p.xz=R(.35)*p.xz;p.yz=R(.45)*p.yz;}
 if(uObj==9){p.yz=R(.16)*p.yz;p.xz=R(.42)*p.xz;}
 if(uObj==10){p.yz=R(.55)*p.yz;p.xz=R(.62)*p.xz;}
 return p;}
float caja(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float ruedas(vec3 p){vec3 q=vec3(abs(p.x)-.63,p.y+.33,abs(p.z)-.42);return max(length(q.xy)-.215,abs(q.z)-.09)-.02;}
float cil(vec3 p,float r,float h,float b){vec2 d=vec2(length(p.yz)-r+b,abs(p.x)-h+b);return min(max(d.x,d.y),0.)+length(max(d,0.))-b;}
float map(vec3 q){vec3 p=loc(q);
 if(uObj==0){float ax=abs(p.x);float r=.5-.10*smoothstep(.78,.95,ax);float d=cil(p,r,.98,.03);
   float hueco=cil(p-vec3(sign(p.x)*1.0,0,0),.34,.06,.02);return max(d,-hueco)*.8;}
 if(uObj==1){float L=length(p*vec3(.86,1.02,1.));float d=L-.78-.05*smoothstep(.0,1.,p.x)*0.;
   d-=.07*exp(-pow(p.y/.05,2.)) ; // costura
   d-=.10*exp(-pow((p.x-.95)/.18,2.)-dot(p.yz,p.yz)*18.);
   float w=ns(p*4.+3.*ns(p*3.));d+=.10*pow(1.-abs(2.*w-1.),3.)*smoothstep(.04,.14,abs(p.y));d+=.03*fbm(p*9.);return d*.55;}
 if(uObj==2){float d=length(p*vec3(.9,1.,1.))-.9;d+=.006*sin(atan(p.z,p.y)*10.);return d*.8;}
 if(uObj==3){float a=atan(p.z,p.x);float r=length(p.xz);float g=pow(abs(cos(a*5.+.2)),.45);
   float prof=sqrt(max(0.,1.-pow(p.y/.74,2.)));
   vec2 c=vec2(r-.42,p.y*1.02);float d=length(c)-.56-.10*(g-.75)*smoothstep(.0,.5,r);
   d=max(d,-10.);float t=length(p-vec3(.05+.16*(p.y-.5)*(p.y-.5)*4.,clamp(p.y,.3,.86),0.))-(.085+.03*sin(a*5.)*.5+.05*smoothstep(.55,.4,p.y));
   d=smin(d,t,.05);return d*.6;}
 if(uObj==4){float d=length(p*vec3(.93,1.,1.))-.86;float a=atan(p.z,p.y);
   d-=.022*pow(ns(vec3(p.x*2.2,a*16.,2.)),1.5)+.02*ns(vec3(p.x*7.,a*34.,5.));
   vec3 q2=p-vec3(.86,0,0);
   for(int i=0;i<3;i++){float b=float(i)*2.094+.4;d=max(d,-(length(q2-vec3(0.02,cos(b)*.2,sin(b)*.2))-.085));}
   return d*.6;}
 if(uObj==5){vec3 b=abs(p)-vec3(1.02,.34,.52);float d=length(max(b,0.))+min(max(b.x,max(b.y,b.z)),0.)-.035;
   for(int i=-1;i<=1;i++){d=max(d,-(length(p.xz-vec2(float(i)*.6,0.))-.19));}
   d+=.03*fbm(p*7.)+.012*ns(p*30.)-.02;return d*.7;}
 if(uObj==7){float d=length(p*vec3(.98-.07*p.x,1.22+.10*p.x,1.2+.1*p.x))-.93;d+=.012*smoothstep(.16,.02,vor(p*9.));return d*.6;}
 if(uObj==8){float d=length(p)-.93;for(int i=0;i<3;i++){float b=float(i)*2.094+.5;float r=i==0?.13:.115;vec3 c=normalize(vec3(cos(b)*.24,sin(b)*.24+.12,1.))*.93;d=max(d,-(length(p-c)-r));}return d*.8;}
 if(uObj==9){float b=caja(p-vec3(0,-.13,0),vec3(1.08,.22,.47),.10);b=smin(b,caja(p-vec3(.78,-.06,0),vec3(.30,.13,.45),.09),.06);
   vec3 q=p-vec3(-.12,.12,0);float inc=.62-.62*clamp(q.y,0.,.5);float c=max(caja(q,vec3(.75,.36,.42-.12*max(q.y,0.)),.08),(abs(q.x)-inc-.04)*.85);b=smin(b,c,.05);
   b=max(b,-(length(vec2(abs(p.x)-.63,p.y+.33))-.255));return min(b,ruedas(p))*.7;}
 if(uObj==10){float d=caja(p,vec3(.70,.60,.70),.05);d+=.05*(fbm(p*3.5)-.5)+.02*ns(p*22.);d+=.05*smoothstep(.17,.05,vor(p*4.3+2.));return d*.7;}
 float d=length(p*vec3(.86,1.08,1.))-.86;d+=.34*(fbm(p*1.5+4.)-.5);
 float v=vor(p*2.7+1.3);d+=.15*smoothstep(.62,.0,v);float v2=vor(p*5.5+9.);d+=.045*smoothstep(.55,.0,v2);return d*.5;}
vec3 nor(vec3 p){vec2 e=vec2(.0022,0);return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}
float ao(vec3 p,vec3 n){float s=0.,w=1.;for(int i=1;i<=5;i++){float h=.05*float(i);s+=(h-map(p+n*h))*w;w*=.72;}return clamp(1.-1.7*s,0.,1.);}
vec3 color(vec3 q,vec3 n,out float br,out float met){vec3 p=loc(q);br=.25;met=0.;
 if(uObj==0){met=.35;br=1.;float ax=abs(p.x);float a=atan(p.y,p.z);
   if(ax>.80)return vec3(.80,.82,.85)*(.85+.15*sin(length(p.yz)*70.));
   float o=.16*sin(p.x*4.2+a*1.0)+.02;float y=p.y+.02;
   if(abs(y-o)<.085)return vec3(.97,.96,.93);if(abs(y-o-.16)<.022)return vec3(.99,.80,.25);
   return vec3(.80,.06,.09);}
 if(uObj==1){float f=fbm(p*6.);float w=ns(p*4.+3.*ns(p*3.));float g=pow(1.-abs(2.*w-1.),3.);
   return mix(mix(vec3(.80,.56,.31),vec3(.64,.40,.19),f),vec3(.36,.19,.08),g*.75);}
 if(uObj==2){br=.7;float a=atan(p.z,p.y);float m=a*10./6.2832+.55*(fbm(vec3(p.x*3.,a*2.,1.))-.5)+.25*(ns(vec3(p.x*9.,a*9.,3.))-.5);
   float s=abs(fract(m)-.5)*2.;vec3 c=mix(vec3(.06,.25,.09),vec3(.50,.71,.30),smoothstep(.38,.62,s));
   c*=.85+.3*ns(vec3(p.x*20.,a*14.,3.));return mix(c,vec3(.72,.72,.42),smoothstep(.93,1.02,abs(p.x)));}
 if(uObj==3){br=.55;float r=length(p.xz);if(p.y>.47&&r<.30+.1*(p.y-.4))return mix(vec3(.38,.47,.17),vec3(.60,.55,.28),ns(p*vec3(26,5,26)));
   float a=atan(p.z,p.x);float g=pow(abs(cos(a*5.+.2)),.45);return mix(vec3(.72,.27,.03),vec3(1.,.55,.10),g)*(.86+.25*fbm(p*5.));}
 if(uObj==4){float a=atan(p.z,p.y);float f=ns(vec3(p.x*3.,a*22.,2.))*.6+ns(vec3(p.x*8.,a*48.,5.))*.4;
   vec3 c=mix(vec3(.24,.12,.05),vec3(.66,.43,.22),f);vec3 q2=p-vec3(.86,0,0);
   for(int i=0;i<3;i++){float b=float(i)*2.094+.4;c*=mix(.25,1.,smoothstep(.07,.13,length(q2-vec3(0.02,cos(b)*.2,sin(b)*.2))));}return c;}
 if(uObj==5){float f=fbm(p*5.);vec3 c=mix(vec3(.60,.20,.11),vec3(.86,.40,.24),f);c=mix(c,vec3(.92,.66,.50),step(.80,ns(p*22.))*.45);c*=1.-.35*step(.84,ns(p*27.+9.));return c;}
 if(uObj==7){br=.6;vec3 c=mix(vec3(.96,.91,.79),vec3(.86,.77,.60),fbm(p*2.6));return mix(c,vec3(.62,.50,.34),smoothstep(.17,.05,vor(p*9.))*.55);}
 if(uObj==8){br=1.3;met=.12;float f=fbm(p*2.2+2.*fbm(p*1.7));vec3 c=mix(vec3(.05,.07,.38),vec3(.16,.42,.90),smoothstep(.42,.62,f));c=mix(c,vec3(.75,.88,1.),smoothstep(.62,.72,f)*.7);return length(p)<.90?vec3(.03):c;}
 if(uObj==9){br=.9;if(ruedas(p)<.012){vec2 q=vec2(abs(p.x)-.63,p.y+.33);float r=length(q);if(r<.125){met=.4;float a=atan(q.y,q.x);return r<.035||abs(fract(a*5./6.2832)-.5)<.24?vec3(.80,.82,.86):vec3(.10);}br=.15;return vec3(.07,.07,.08);}
   met=.10;vec3 q=p-vec3(-.12,.12,0);vec3 am=vec3(.98,.72,.06);
   if(q.y>.055&&q.y<.285){float inc=.62-.62*q.y;if(abs(n.y)<.62&&(abs(p.z)>.33?(abs(q.x)<inc-.10&&abs(q.x-.06)>.035):abs(p.z)<.31)){br=1.6;met=.35;return vec3(.13,.19,.26);}}
   if(p.x>.90&&p.y>-.14&&p.y<.02&&abs(p.z)>.22)return vec3(1.,.98,.85)*1.1;if(p.x<-1.0&&p.y>-.12&&p.y<.0&&abs(p.z)>.24)return vec3(.85,.08,.06);
   if(p.y<-.27)return vec3(.13,.13,.15);if(abs(p.x-.02)<.009&&p.y<.17&&abs(p.z)>.3)return am*.35;if(abs(p.x-.66)<.008&&p.y>-.1&&p.y<.1&&abs(p.z)>.3)return am*.4;if(abs(p.y-.02)<.02&&abs(p.x+.18)<.06&&abs(p.z)>.3)return vec3(.2);return am;}
 if(uObj==10){br=.08;float f=fbm(p*4.);vec3 c=mix(vec3(.50,.51,.52),vec3(.70,.70,.68),f);float v=vor(p*5.2+4.);c=mix(c,mix(vec3(.36,.35,.35),vec3(.80,.74,.64),h3(floor(p*5.2+4.))),smoothstep(.30,.22,v)*.75);return c*(.9+.2*ns(p*30.));}
 met=.85;br=.9;float f=fbm(p*4.);float v=vor(p*2.7+1.3);vec3 c=mix(vec3(.17,.17,.20),vec3(.52,.52,.56),smoothstep(.2,.62,v));
 c=mix(c,vec3(.42,.25,.14),smoothstep(.55,.72,f)*.55);return c;}
vec3 cielo(vec3 r){float a=smoothstep(-.6,.9,r.y);vec3 c=mix(vec3(.10,.10,.13),vec3(.85,.90,1.),a);c+=1.4*smoothstep(.80,.93,dot(r,normalize(vec3(-.55,.75,.55))));
 c*=.75+.5*smoothstep(-.2,.3,sin(r.x*5.+r.y*3.));return c;}
void main(){vec2 u=((gl_FragCoord.xy+uJit)/uRes*2.-1.)*1.3;vec3 ro=vec3(u*.93,4.),rd=normalize(vec3(u*.07,-3.));
 float t=2.,mn=9.;bool hit=false;for(int i=0;i<260;i++){float d=map(ro+rd*t);mn=min(mn,d);if(d<.0007){hit=true;break;}t+=d;if(t>6.5)break;}
 float cont=.030;
 if(!hit){float a=1.-smoothstep(.55*cont,.75*cont,mn);gl_FragColor=vec4(vec3(.07,.05,.05)*a,a);return;}
 vec3 p=ro+rd*t,n=nor(p);float br,met;vec3 c=color(p,n,br,met);
 vec3 L=normalize(vec3(-.55,.8,.75));float dif=max(0.,dot(n,L));float sh=1.;float s=.04;for(int i=0;i<40;i++){float d=map(p+L*s);sh=min(sh,9.*d/s);s+=clamp(d,.01,.12);if(s>2.)break;}sh=clamp(sh,0.,1.);
 float o=ao(p,n);float wrap=max(0.,dot(n,L)*.5+.5);
 vec3 col=c*(vec3(1.,.96,.88)*1.15*dif*mix(.35,1.,sh)+vec3(.55,.62,.75)*.55*wrap*o+vec3(.35,.28,.22)*.35*max(0.,-n.y)*o);
 vec3 r=reflect(rd,n);float fr=pow(1.-max(0.,dot(n,-rd)),3.);
 col=mix(col,c*cielo(r)*1.5*o,met*.6);col+=br*(.10+.45*fr)*cielo(r)*.35*o;
 col+=br*.55*pow(max(0.,dot(r,L)),42.)*sh;
 float borde=smoothstep(.42,.12,dot(n,-rd));col*=mix(1.,.32,borde); // contorno pintado
 col=pow(clamp(col,0.,1.),vec3(.80));col=mix(vec3(dot(col,vec3(.3,.6,.1))),col,1.14);
 gl_FragColor=vec4(clamp(col,0.,1.),1.);}`;
const b = await pw.chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const pag = await b.newPage();
for (const nombre of pedidos) {
  const datos = await pag.evaluate(({ FS, obj }) => {
    const N = 640, M = 3;
    const cv = document.createElement("canvas"); cv.width = cv.height = N;
    const gl = cv.getContext("webgl", { preserveDrawingBuffer: true, premultipliedAlpha: true });
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}")); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, "a"); gl.vertexAttribPointer(gl.getAttribLocation(p, "a"), 2, gl.FLOAT, false, 0, 0);
    gl.uniform1i(gl.getUniformLocation(p, "uObj"), obj); gl.uniform1f(gl.getUniformLocation(p, "uRes"), N);
    const suma = new Float32Array(N * N * 4), px = new Uint8Array(N * N * 4);
    for (let i = 0; i < M * M; i++) { gl.uniform2f(gl.getUniformLocation(p, "uJit"), ((i % M) + 0.5) / M - 0.5, (Math.floor(i / M) + 0.5) / M - 0.5); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, N, N, gl.RGBA, gl.UNSIGNED_BYTE, px); for (let k = 0; k < px.length; k++) suma[k] += px[k]; }
    const c2 = document.createElement("canvas"); c2.width = c2.height = N; const g = c2.getContext("2d"), im = g.createImageData(N, N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const o = ((N - 1 - y) * N + x) * 4, q = (y * N + x) * 4, a = suma[o + 3] / (M * M); for (let k = 0; k < 3; k++) im.data[q + k] = a > 0 ? (suma[o + k] / (M * M)) * (255 / a) : 0; im.data[q + 3] = a; }
    g.putImageData(im, 0, 0); return c2.toDataURL("image/png");
  }, { FS, obj: NOMBRES.indexOf(nombre) });
  fs.writeFileSync(`public/mordida/obj-${nombre}.png`, Buffer.from(datos.split(",")[1], "base64"));
  console.log(nombre);
}
await b.close();
