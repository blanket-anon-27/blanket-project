(()=>{var M={hx:.44,hy:1.05},xe=[[0,-.88,0,-.84,.085,"head"],[0,-.66,0,-.3,.165,"chest"],[0,-.3,0,.04,.15,"abdomen"],[-.215,-.62,-.245,-.34,.048,"r_upperarm"],[-.245,-.34,-.255,-.08,.042,"r_forearm"],[-.255,-.08,-.255,-.01,.038,"r_hand"],[.215,-.62,.245,-.34,.048,"l_upperarm"],[.245,-.34,.255,-.08,.042,"l_forearm"],[.255,-.08,.255,-.01,.038,"l_hand"],[-.09,.04,-.11,.47,.082,"r_thigh"],[-.11,.47,-.12,.86,.058,"r_shin"],[-.12,.86,-.12,.94,.045,"r_foot"],[.09,.04,.11,.47,.082,"l_thigh"],[.11,.47,.12,.86,.058,"l_shin"],[.12,.86,.12,.94,.045,"l_foot"]],be=xe,ge={"Right arm":["r_upperarm","r_forearm","r_hand"],"Right lower leg":["r_shin","r_foot"],"Right leg":["r_thigh","r_shin","r_foot"],"Left arm":["l_upperarm","l_forearm","l_hand"],"Left lower leg":["l_shin","l_foot"],"Left leg":["l_thigh","l_shin","l_foot"],"Both lower legs":["r_shin","r_foot","l_shin","l_foot"],"Upper body":["chest","abdomen","r_upperarm","r_forearm","r_hand","l_upperarm","l_forearm","l_hand"],"Lower body":["r_thigh","r_shin","r_foot","l_thigh","l_shin","l_foot"],"Entire body":["chest","abdomen","r_upperarm","r_forearm","r_hand","l_upperarm","l_forearm","l_hand","r_thigh","r_shin","r_foot","l_thigh","l_shin","l_foot"]};function Re(i,o,e){let[c,l,f,r]=e,t=f-c,a=r-l,h=t*t+a*a,v=h>0?((i-c)*t+(o-l)*a)/h:0;v=Math.max(0,Math.min(1,v));let s=c+v*t-i,u=l+v*a-o;return Math.sqrt(s*s+u*u)}var T={res:.01,nx:0,ny:0,h:null};(function(){T.nx=Math.round(2*M.hx/T.res)+1,T.ny=Math.round(2*M.hy/T.res)+1,T.h=new Float32Array(T.nx*T.ny);for(let o=0;o<T.ny;o++)for(let e=0;e<T.nx;e++){let c=-M.hx+e*T.res,l=-M.hy+o*T.res,f=0;for(let r of xe){let t=Re(c,l,r),a=r[4];if(t<a){let h=r[5]==="chest"||r[5]==="abdomen"?.62:.95;f=Math.max(f,(a+Math.sqrt(a*a-t*t))*h)}}T.h[o*T.nx+e]=f}})();function pe(i,o){if(Math.abs(i)>M.hx||Math.abs(o)>M.hy)return-.55;let e=(i+M.hx)/T.res,c=(o+M.hy)/T.res,l=Math.min(T.nx-2,Math.max(0,Math.floor(e))),f=Math.min(T.ny-2,Math.max(0,Math.floor(c))),r=e-l,t=c-f,a=f*T.nx+l;return T.h[a]*(1-r)*(1-t)+T.h[a+1]*r*(1-t)+T.h[a+T.nx]*(1-r)*t+T.h[a+T.nx+1]*r*t}var ae=(()=>{let i=[];for(let e=-M.hy;e<=M.hy;e+=.032)for(let c=-M.hx;c<=M.hx;c+=.032){let l=null,f=1e9;for(let r of xe){let t=Re(c,e,r)/r[4];t<1&&t<f&&(f=t,l=r[5])}l&&i.push({x:c,y:e,z:pe(c,e),part:l})}return i})();function Ce(){let r=new Float32Array(2730),t=new Float32Array(910*3),a=new Float32Array(910*3),h=1.25/25,v=1.7/34,s=[],u=(n,p)=>p*26+n;function _(){for(let n=0;n<35;n++)for(let p=0;p<26;p++){let y=u(p,n)*3;r[y]=-1.25/2+p*h,r[y+1]=-.75+n*v,r[y+2]=.32,a[y]=a[y+1]=a[y+2]=0}z.grip=null,z.time=0;for(let n=0;n<260;n++)q(1/60);for(let n=0;n<a.length;n++)a[n]=0}let X=(n,p,y)=>{let A=r[n*3]-r[p*3],$=r[n*3+1]-r[p*3+1];s.push([n,p,0,y])};for(let n=0;n<35;n++)for(let p=0;p<26;p++){if(p<25&&s.push([u(p,n),u(p+1,n),h,1]),n<34&&s.push([u(p,n),u(p,n+1),v,1]),p<25&&n<34){let y=Math.hypot(h,v);s.push([u(p,n),u(p+1,n+1),y,.7]),s.push([u(p+1,n),u(p,n+1),y,.7])}p<24&&s.push([u(p,n),u(p+2,n),2*h,.06]),n<33&&s.push([u(p,n),u(p,n+2),2*v,.06])}let R=[];for(let n=0;n<34;n++)for(let p=0;p<25;p++)R.push([u(p,n),u(p+1,n),u(p+1,n+1)]),R.push([u(p,n),u(p+1,n+1),u(p,n+1)]);let w=.038,j=w,k=new Map;function D(){k.clear();for(let n=0;n<910;n++){let p=(Math.floor(t[n*3]/j)+512)*4096+(Math.floor(t[n*3+1]/j)+512),y=k.get(p);y||k.set(p,y=[]),y.push(n)}for(let n=0;n<910;n++){let p=Math.floor(t[n*3]/j)+512,y=Math.floor(t[n*3+1]/j)+512,A=n%26,$=n/26|0;for(let b=-1;b<=1;b++)for(let g=-1;g<=1;g++){let N=k.get((p+b)*4096+y+g);if(N)for(let E of N){if(E<=n)continue;let Z=E%26,V=E/26|0;if(Math.abs(A-Z)<=2&&Math.abs($-V)<=2)continue;let G=t[E*3]-t[n*3],H=t[E*3+1]-t[n*3+1],W=t[E*3+2]-t[n*3+2],O=G*G+H*H+W*W;if(O>=w*w||O<1e-12)continue;let J=Math.sqrt(O),d=(w-J)/J*.5,m=1;t[n*3]-=G*d*.3,t[n*3+1]-=H*d*.3,t[n*3+2]-=W*d*m,t[E*3]+=G*d*.3,t[E*3+1]+=H*d*.3,t[E*3+2]+=W*d*m}}}}function I(n,p){let y=t[n],A=t[n+1],$=pe(y,A)+.008;if(t[n+2]<$&&(t[n+2]=$,t[n]=r[n]+(t[n]-r[n])*p,t[n+1]=r[n+1]+(t[n+1]-r[n+1])*p),t[n+2]<0&&Math.abs(y)<=M.hx+.005&&Math.abs(A)<=M.hy+.005){let b=M.hx+.012-Math.abs(y),g=M.hy+.012-Math.abs(A);b<g?t[n]=Math.sign(y||1)*(M.hx+.012):t[n+1]=Math.sign(A||1)*(M.hy+.012)}}function q(n){let y=n/3;for(let A=0;A<3;A++){for(let b=0;b<910;b++){let g=b*3;a[g+2]-=9.81*y,t[g]=r[g]+a[g]*y,t[g+1]=r[g+1]+a[g+1]*y,t[g+2]=r[g+2]+a[g+2]*y}let $=z.grip;for(let b=0;b<4;b++){for(let g of s){let N=g[0]*3,E=g[1]*3,Z=t[E]-t[N],V=t[E+1]-t[N+1],G=t[E+2]-t[N+2],H=Math.sqrt(Z*Z+V*V+G*G)||1e-9,W=(H-g[2])/H*.5*g[3];g[3]<.5&&H<g[2]&&(W*=.15);let O=1,J=1;$&&(g[0]===$.idx?(O=0,J=2):g[1]===$.idx&&(J=0,O=2)),t[N]+=Z*W*O,t[N+1]+=V*W*O,t[N+2]+=G*W*O,t[E]-=Z*W*J,t[E+1]-=V*W*J,t[E+2]-=G*W*J}if($){let g=$.idx*3;t[g]=$.x,t[g+1]=$.y,t[g+2]=$.z}for(let g=0;g<910;g++)(!$||g!==$.idx)&&I(g*3,.35)}D();for(let b=0;b<910;b++)(!$||b!==$.idx)&&I(b*3,.5);for(let b=0;b<910*3;b++)a[b]=(t[b]-r[b])/y*.985,r[b]=t[b]}z.time+=n}let z={NX:26,NY:35,n:910,p:r,tris:R,step:q,reset:_,grip:null,time:0};return _(),z}function Pe(i,o,e,c,l,f){let r=-1,t=-1e9;for(let s=0;s<i.n;s++){let u=i.p[s*3]-o,_=i.p[s*3+1]-e;u*u+_*_<.07*.07&&i.p[s*3+2]>t&&(t=i.p[s*3+2],r=s)}if(r<0)return null;let a=i.p[r*3+2],h=Math.hypot(c-o,l-e);return{idx:r,gx:o,gy:e,rx:c,ry:l,task:f,z0:a,t:0,lift:.5,move:Math.max(.6,h/.45),lower:.4,settle:1.6,done:!1}}function _e(i,o,e){o.t+=e;let{lift:c,move:l,lower:f}=o,r=o.t,t=(s,u)=>o.task==="recover"?.4:Math.max(.05,pe(s,u)+.055),a,h,v;if(r<c){let s=r/c;a=o.gx,h=o.gy,v=o.z0+(t(a,h)-o.z0)*s}else if(r<c+l){let s=(r-c)/l,u=s*s*(3-2*s);a=o.gx+(o.rx-o.gx)*u,h=o.gy+(o.ry-o.gy)*u,v=t(a,h)}else if(r<c+l+f){let s=(r-c-l)/f;a=o.rx,h=o.ry;let u=t(a,h),_=Math.max(.05,pe(a,h)+.05);v=o.task==="recover"?u:u+(_-u)*s}else{i.grip=null,o.releasedAt=o.releasedAt??r,r>c+l+f+o.settle&&(o.done=!0);return}i.grip={idx:o.idx,x:a,y:h,z:v}}function me(i){let r=new Float32Array(16700).fill(-1),t=i.p;for(let a of i.tris){let h=t[a[0]*3],v=t[a[0]*3+1],s=t[a[0]*3+2],u=t[a[1]*3],_=t[a[1]*3+1],X=t[a[1]*3+2],R=t[a[2]*3],w=t[a[2]*3+1],j=t[a[2]*3+2],k=Math.max(0,Math.floor((Math.min(h,u,R)- -.75)/.015)),D=Math.min(99,Math.ceil((Math.max(h,u,R)- -.75)/.015)),I=Math.max(0,Math.floor((Math.min(v,_,w)- -1.25)/.015)),q=Math.min(166,Math.ceil((Math.max(v,_,w)- -1.25)/.015)),z=(_-w)*(h-R)+(R-u)*(v-w);if(!(Math.abs(z)<1e-10))for(let n=I;n<=q;n++)for(let p=k;p<=D;p++){let y=-.75+(p+.5)*.015,A=-1.25+(n+.5)*.015,$=((_-w)*(y-R)+(R-u)*(A-w))/z,b=((w-v)*(y-R)+(h-R)*(A-w))/z,g=1-$-b;if($<-.02||b<-.02||g<-.02)continue;let N=$*s+b*X+g*j,E=n*100+p;N>r[E]&&(r[E]=N)}}return ae.map(a=>{let h=Math.floor((a.x- -.75)/.015),v=Math.floor((a.y- -1.25)/.015),s=r[v*100+h];return s>a.z-.01&&s>-.5})}function we(i){let o=i.p,e=1e9,c=1e9,l=-1e9,f=-1e9;for(let s=0;s<i.n;s++)e=Math.min(e,o[s*3]),l=Math.max(l,o[s*3]),c=Math.min(c,o[s*3+1]),f=Math.max(f,o[s*3+1]);let r=.05;e-=r,c-=r;let t=Math.ceil((l+r-e)/r),a=Math.ceil((f+r-c)/r),h=new Map;for(let s=0;s<i.n;s++){let u=Math.floor((o[s*3]-e)/r)*1e4+Math.floor((o[s*3+1]-c)/r);h.set(u,(h.get(u)||0)+1)}let v=0;for(let s of h.values()){let u=s/i.n;v-=u*Math.log(u)}return v/Math.log(t*a)}function ze(i,o){let e=new Set(ge[o]),c=0,l=0,f=0,r=0;ae.forEach((h,v)=>{h.part!=="head"&&(e.has(h.part)?(r++,i[v]?l++:c++):i[v]||f++)});let t=r/ae.length,a=0;for(let h=1;h<=f;h++)a+=Math.min(t*h,1);return c/(c+.5*(a+l)||1)}function Ne(i,o){let e=0,c=0,l=0,f=0;ae.forEach((a,h)=>{a.part!=="head"&&(i[h]?o[h]||l++:(f++,o[h]?e++:c++))});let r=f/ae.length,t=0;for(let a=1;a<=l;a++)t+=Math.min(r*a,1);return f?e/(e+.5*(t+c)):1}var te=(i,o=document)=>o.querySelector(i);function Le(i){let o=te("canvas",i),e=o.getContext("2d"),c={H:te("[data-out=H]",i),fu:te("[data-out=fu]",i),fr:te("[data-out=fr]",i),hint:te("[data-out=hint]",i)},l=te("[data-target]",i);Object.keys(ge).forEach(d=>{let m=document.createElement("option");m.textContent=d,l.append(m)}),l.value="Both lower legs";let f=Ce(),r="uncover",t=null,a=null,h=null,v=me(f),s=we(f),u=0,_=null,X=null,R=!0,w=!1,j=matchMedia("(prefers-reduced-motion: reduce)").matches,k=300,D=0,I=0,q=1;function z(){q=Math.min(2,window.devicePixelRatio||1);let d=o.clientWidth,m=o.clientHeight;o.width=d*q,o.height=m*q,w=m>d;let S=2*M.hy+.45,F=2*M.hx+.62;k=w?Math.min(m/S,d/F):Math.min(d/S,m/F),D=d/2,I=m/2}let n=(d,m)=>w?[D+d*k,I+m*k]:[D-m*k,I+d*k],p=(d,m)=>w?[(d-D)/k,(m-I)/k]:[(m-I)/k,-(d-D)/k];function y(d,m){let[S,F]=[n(d[0],d[1]),n(d[2],d[3])];e.lineCap="round",e.strokeStyle=m,e.lineWidth=2*d[4]*k,e.beginPath(),e.moveTo(...S),e.lineTo(...F),e.stroke()}function A(){let d=o.clientWidth,m=o.clientHeight;e.setTransform(q,0,0,q,0,0),e.clearRect(0,0,d,m);let S=n(-M.hx,-M.hy),F=n(M.hx,M.hy),K=Math.min(S[0],F[0]),he=Math.min(S[1],F[1]),de=Math.abs(F[0]-S[0]),ne=Math.abs(F[1]-S[1]);e.fillStyle="#e9edee",$(K-10,he-10,de+20,ne+20,18),e.fill(),e.fillStyle="#ffffff",$(K,he,de,ne,12),e.fill();let Y=n(-.3,-1),re=n(.3,-.74);e.fillStyle="#f3f5f5",$(Math.min(Y[0],re[0]),Math.min(Y[1],re[1]),Math.abs(re[0]-Y[0]),Math.abs(re[1]-Y[1]),14),e.fill();let ie=new Set(ge[l.value]);for(let x of be)y(x,"#d8c3ad");for(let x of be)ie.has(x[5])&&y([x[0],x[1],x[2],x[3],x[4]*.55,x[5]],"#e3a36a");let B=f.p,oe=f.tris.map(x=>[x,(B[x[0]*3+2]+B[x[1]*3+2]+B[x[2]*3+2])/3]);oe.sort((x,C)=>x[1]-C[1]);for(let[x]of oe){let C=[B[x[0]*3],B[x[0]*3+1],B[x[0]*3+2]],U=[B[x[1]*3],B[x[1]*3+1],B[x[1]*3+2]],ee=[B[x[2]*3],B[x[2]*3+1],B[x[2]*3+2]],fe=U[0]-C[0],ue=U[1]-C[1],$e=U[2]-C[2],Te=ee[0]-C[0],Ee=ee[1]-C[1],Ae=ee[2]-C[2],le=ue*Ae-$e*Ee,ce=$e*Te-fe*Ae,se=fe*Ee-ue*Te,ve=Math.hypot(le,ce,se)||1;le/=ve,ce/=ve,se/=ve,se<0&&(le=-le,ce=-ce,se=-se);let Ye=Math.max(0,.35*le-.45*ce+.82*se),De=Math.max(0,Math.min(1,(C[2]+U[2]+ee[2])/3/.3)),ye=.52+.48*Ye+.1*De;e.fillStyle=`rgb(${17*ye+8|0},${104*ye+6|0},${106*ye+8|0})`,e.beginPath(),e.moveTo(...n(C[0],C[1])),e.lineTo(...n(U[0],U[1])),e.lineTo(...n(ee[0],ee[1])),e.closePath(),e.fill(),e.strokeStyle=e.fillStyle,e.lineWidth=.8,e.stroke()}R&&ae.forEach((x,C)=>{if(v[C]||x.part==="head")return;let[U,ee]=n(x.x,x.y),fe=ie.has(x.part),ue=r!=="uncover"&&h&&!h[C];e.fillStyle=r==="uncover"?fe?"#c2702a":"#c0392b":ue?"#c2702a":"#c0392b",e.beginPath(),e.arc(U,ee,Math.max(2,k*.008),0,7),e.fill()});let Q=f.grip;if(a&&b(a.gx,a.gy,a.rx,a.ry,r==="uncover"?"#11686a":"#c2702a",!0),t&&!t.done&&b(t.gx,t.gy,t.rx,t.ry,t.task==="uncover"?"#11686a":"#c2702a",!1,.35),Q){let[x,C]=n(Q.x,Q.y),U=9+Q.z*40;e.fillStyle="rgba(20,24,27,0.18)",e.beginPath(),e.arc(x+Q.z*30,C+Q.z*30,U,0,7),e.fill(),e.fillStyle="#14181b",e.beginPath(),e.arc(x,C,U*.55,0,7),e.fill(),e.strokeStyle="#fff",e.lineWidth=2,e.beginPath(),e.arc(x,C,U*.55,0,7),e.stroke()}e.fillStyle="#7b858b",e.font="500 12px Inter, sans-serif",e.textAlign="center";let Se=n(0,-1.18);e.fillText("head",Se[0],Se[1]+4)}function $(d,m,S,F,K){e.beginPath(),e.roundRect?e.roundRect(d,m,S,F,K):e.rect(d,m,S,F)}function b(d,m,S,F,K,he,de=1){let ne=n(d,m),Y=n(S,F);e.globalAlpha=de,e.strokeStyle=K,e.fillStyle=K,e.lineWidth=3,e.setLineDash(he?[7,6]:[]),e.beginPath(),e.moveTo(...ne),e.lineTo(...Y),e.stroke(),e.setLineDash([]),e.beginPath(),e.arc(...ne,7,0,7),e.fillStyle="#fff",e.fill(),e.lineWidth=3,e.stroke();let re=Y[0]-ne[0],ie=Y[1]-ne[1],B=Math.hypot(re,ie)||1,oe=re/B,Q=ie/B;e.fillStyle=K,e.beginPath(),e.moveTo(...Y),e.lineTo(Y[0]-oe*14-Q*7,Y[1]-Q*14+oe*7),e.lineTo(Y[0]-oe*14+Q*7,Y[1]-Q*14-oe*7),e.fill(),e.globalAlpha=1}function g(){v=me(f),s=we(f),c.H.textContent=s.toFixed(3),r!=="uncover"&&h&&(_=ze(h,l.value)),r==="done"&&(X=Ne(h,v)),c.fu.textContent=_==null?"\u2013":_.toFixed(2),c.fr.textContent=X==null?"\u2013":X.toFixed(2),i.dataset.stage=r}function N(){c.hint.textContent=t&&!t.done?t.task==="uncover"?"Uncovering\u2026":"Re-covering\u2026":r==="uncover"?"Drag from the grasp point to the release point to uncover the highlighted target.":r==="recover"?"Drag again to re-cover the exposed area. The gripper takes the top layer and lifts it.":"Done. Reset to try another pair of pulls."}function E(d){let m=o.getBoundingClientRect();return p(d.clientX-m.left,d.clientY-m.top)}o.addEventListener("pointerdown",d=>{if(t&&!t.done||r==="done")return;let[m,S]=E(d);Math.abs(m)>.7||Math.abs(S)>1.3||(a={gx:m,gy:S,rx:m,ry:S},o.setPointerCapture(d.pointerId))}),o.addEventListener("pointermove",d=>{if(!a)return;let[m,S]=E(d);a.rx=Z(m,-M.hx,M.hx),a.ry=Z(S,-M.hy,M.hy)}),o.addEventListener("pointerup",()=>{if(!a)return;let d=a;a=null,!(Math.hypot(d.rx-d.gx,d.ry-d.gy)<.08)&&V(d.gx,d.gy,d.rx,d.ry)});let Z=(d,m,S)=>Math.max(m,Math.min(S,d));function V(d,m,S,F){let K=Pe(f,d,m,S,F,r==="uncover"?"uncover":"recover");if(!K){c.hint.textContent="Start the drag on the blanket so the gripper has cloth to grasp.";return}t=K,N()}te("[data-act=reset]",i).onclick=()=>{f.reset(),r="uncover",t=null,h=null,_=X=null,g(),N()};let G={both:[[0,.92,0,.3],[0,.38,0,.88]]};i.querySelectorAll("[data-example]").forEach(d=>d.onclick=()=>{let[m,S]=G[d.dataset.example];f.reset(),r="uncover",h=null,_=X=null,l.value="Both lower legs",g(),V(...m),H=()=>V(...S)}),te("[data-act=points]",i).onchange=d=>{R=d.target.checked},l.onchange=()=>{r==="uncover"&&g()};let H=null,W=performance.now(),O=!0;new IntersectionObserver(d=>{O=d[0].isIntersecting}).observe(o);function J(d){let m=Math.min(.03333333333333333,(d-W)/1e3);if(W=d,O){if(t&&!t.done&&(_e(f,t,1/60),f.step(1/60),j||(_e(f,t,1/60),f.step(1/60)),t.done&&(t.task==="uncover"?(v=me(f),h=v.slice(),r="recover"):r="done",t=null,g(),N(),H))){let S=H;H=null,setTimeout(S,500)}d-u>220&&(u=d,g()),A()}requestAnimationFrame(J)}new ResizeObserver(z).observe(o),z(),g(),N(),requestAnimationFrame(J),i._sandbox={sim:f,start:V,get stage(){return r},get fu(){return _},get fr(){return X}}}var je=[{id:"title",start:0},{id:"motivation",start:7.59},{id:"problem",start:28.41},{id:"approach",start:48.05},{id:"dynamics",start:64.41},{id:"entropy",start:85.97},{id:"finetune",start:129.27},{id:"real",start:160.2},{id:"human",start:176.54},{id:"conclusion",start:204.38}];var Fe={"0":["init_bed","blanket_drop","blanket_drop","blanket_drop","blanket_drop","uncover_initial","uncover_translate","uncover_translate","uncover_translate","uncover_translate","uncover_translate","uncover_translate","uncover_translate","uncover_translate","uncover_pre_release_settle","uncover_intermediate","recover_lift","recover_translate","recover_translate","recover_translate","recover_translate","recover_pre_release_settle","recover_release","recover_final"],"200":["init_bed","blanket_drop","blanket_drop","blanket_drop","blanket_drop","uncover_initial","uncover_translate","uncover_translate","uncover_translate","uncover_translate","uncover_translate","uncover_translate","uncover_translate","uncover_translate","uncover_release","uncover_intermediate","recover_lift","recover_translate","recover_translate","recover_translate","recover_translate","recover_pre_release_settle","recover_release","recover_final"]};var Ie=`WEBVTT

1
00:00:01.200 --> 00:00:06.395
Uncover to Re-cover: model-based blanket manipulation for in-bed assistance.

2
00:00:08.395 --> 00:00:15.896
When someone needs help in bed, with bathing, dressing or a check-up, a caregiver rarely pulls the blanket off entirely.

3
00:00:16.196 --> 00:00:21.387
They expose only the part of the body they need, and afterwards they cover it back up.

4
00:00:21.787 --> 00:00:27.614
For an assistive robot, that means two coupled tasks: uncovering a target, then re-covering it.

5
00:00:28.414 --> 00:00:33.408
Earlier systems handle only one of these tasks: uncovering, or re-covering.

6
00:00:33.708 --> 00:00:38.778
But the blanket left behind by the first pull decides how hard the second one will be.

7
00:00:39.078 --> 00:00:47.248
Folds and overlapping layers hide the cloth's structure, so a pull that uncovers well can leave a state that is hard to undo.

8
00:00:48.048 --> 00:00:51.727
We plan both actions over learned models of cloth dynamics.

9
00:00:52.127 --> 00:00:56.460
Uncovering uses an objective that discourages disordered cloth.

10
00:00:56.860 --> 00:00:59.460
The robot then observes the blanket again,

11
00:00:59.560 --> 00:01:03.607
and plans re-covering with a model fine-tuned to predict smoothing.

12
00:01:04.407 --> 00:01:07.780
Each action is a single grasp and release on the bed.

13
00:01:08.180 --> 00:01:12.972
We turn the observed blanket into a graph, linking points that lie close together.

14
00:01:13.372 --> 00:01:18.254
A graph neural network predicts how every point moves under a candidate action,

15
00:01:18.354 --> 00:01:25.174
and an evolution strategy (CMA-ES) searches for the action that best exposes, or covers, the target body points.

16
00:01:26.574 --> 00:01:32.636
To keep the intermediate state manageable, we add an entropy term to the uncovering objective.

17
00:01:32.936 --> 00:01:38.822
It rewards cloth that is spread evenly over the bed, so bunched, overlapping states score worse.

18
00:01:39.422 --> 00:01:44.839
Both runs start from the same blanket and use the same re-covering objective.

19
00:01:47.839 --> 00:01:52.548
Without the entropy term, the re-covering pull drags the cloth across the chest.

20
00:01:53.948 --> 00:02:07.874
In simulation, \u03B3 = 200 raises re-covering F\u2081 from 0.63 to 0.73, while uncovering stays close: 0.77 vs. 0.81.

21
00:02:09.274 --> 00:02:15.935
Re-covering is also harder to predict. Nearby points in the graph may belong to different layers of cloth.

22
00:02:16.235 --> 00:02:20.674
So we fine-tune the re-covering model on interactions rich in smoothing.

23
00:02:21.074 --> 00:02:28.765
For the same action, the base model predicts dragging, while the fine-tuned model predicts the unfurling seen in simulation.

24
00:02:29.365 --> 00:02:39.005
Fine-tuning raises re-covering F\u2081 from 0.68 to 0.73, on par with a model given the true mesh connectivity.

25
00:02:40.205 --> 00:02:49.309
On the real robot, three RGB-D cameras capture the blanket, and the simulation-trained models are used without further training.

26
00:02:49.709 --> 00:02:55.737
Each trial uncovers the target, re-observes the cloth, and plans a single re-covering pull.

27
00:02:57.137 --> 00:03:06.584
We evaluated the full sequence with ten participants, each holding five self-chosen poses: 50 paired trials across seven targets.

28
00:03:06.984 --> 00:03:14.255
Overall F\u2081 was 0.77 for uncovering and 0.75 for re-covering.

29
00:03:14.755 --> 00:03:21.681
Lower-body re-covering remained the hardest case; friction sometimes made the gripper release the blanket early.

30
00:03:24.981 --> 00:03:30.389
Sequential blanket manipulation depends on the state each action leaves behind.

31
00:03:30.789 --> 00:03:37.624
By planning uncovering with re-covering in mind, a robot can uncover a person and then cover them back up.

`;(function(){let o=document.getElementById("film");if(!o||!window.VTTCue)return;let e=o.addTextTrack("subtitles","English","en");e.mode="showing";let c=l=>{let[f,r,t]=l.split(":");return+f*3600+ +r*60+parseFloat(t)};Ie.split(/\r?\n\r?\n/).forEach(l=>{let f=l.trim().split(/\r?\n/),r=f.findIndex(h=>h.includes("-->"));if(r<0)return;let[t,a]=f[r].split("-->").map(h=>h.trim().split(" ")[0]);e.addCue(new VTTCue(c(t),c(a),f.slice(r+1).join(`
`)))})})();var P=(i,o=document)=>o.querySelector(i),We=(i,o=document)=>[...o.querySelectorAll(i)],qe=matchMedia("(prefers-reduced-motion: reduce)").matches,Ge=P(".bar");addEventListener("scroll",()=>Ge.classList.toggle("scrolled",scrollY>260),{passive:!0});var Je={title:"Title",motivation:"Motivation",problem:"Problem",approach:"Approach",dynamics:"Dynamics",entropy:"Entropy",finetune:"Fine-tuning",real:"Real robot",human:"Human study",conclusion:"Takeaway"},L=P("#film"),Be=!1;function ke(i){if(L.seekable.length&&L.seekable.end(0)>1||Be||!L.currentSrc){i&&i();return}Be=!0;let e=L.currentSrc.replace(/([?&])r=\d+/,"").replace(/\?$/,""),c=L.currentTime,l=L.paused;L.src=e+(e.includes("?")?"&":"?")+"r="+Date.now(),L.addEventListener("loadedmetadata",()=>{c&&(L.currentTime=c),i?i():l||L.play()},{once:!0}),L.load()}L.readyState>=1?ke():L.addEventListener("loadedmetadata",()=>ke(),{once:!0});Promise.resolve(je).then(i=>{let o=P("#chapters");i.forEach(e=>{let c=document.createElement("li"),l=document.createElement("button"),f=Math.floor(e.start/60),r=String(Math.floor(e.start%60)).padStart(2,"0");l.type="button",l.textContent=`${f}:${r} ${Je[e.id]}`,l.dataset.t=e.start,l.onclick=()=>ke(()=>{L.currentTime=e.start+.05,L.play()}),c.append(l),o.append(c)}),L.addEventListener("timeupdate",()=>{let e=null;for(let c of We("button",o))L.currentTime+.1>=+c.dataset.t&&(e=c);We("button",o).forEach(c=>c.setAttribute("aria-current",String(c===e)))})});Le(P(".sandbox"));(async()=>{let i=Fe,o=P('#pair img[data-w="200"]'),e=P('#pair img[data-w="0"]'),c=P("#pair .drag-mark"),l=P("[data-act=scrub]"),f=P("[data-out=phase]"),r=P("[data-act=play]"),t=s=>({uncover_initial:"Before uncovering",uncover_translate:"Uncovering",uncover_pre_release_settle:"Uncovering: release",uncover_release:"Uncovering: release",uncover_intermediate:"After uncovering",recover_lift:"Re-covering: lift",recover_translate:"Re-covering",recover_pre_release_settle:"Re-covering: settle",recover_release:"Re-covering: release"})[s]||s;for(let s=5;s<23;s++)for(let u of[0,200]){let _=new Image;_.src=`static/img/sim/w${u}_${String(s).padStart(2,"0")}.jpg`}function a(s){let u=s>=23,_=Math.min(22,s),X=String(_).padStart(2,"0");o.src=`static/img/sim/w200_${X}.jpg`,e.src=u?"static/img/sim/w0_end.jpg":`static/img/sim/w0_${X}.jpg`,o.alt=`\u03B3 = 200, ${t(i[200][_])}`,e.alt=u?"\u03B3 = 0 re-covering endpoint: cloth dragged across the chest":`\u03B3 = 0, ${t(i[0][_])}`,c.hidden=!u,f.textContent=u?"Re-covering endpoint":t(i[0][_]),l.value=s}let h=null;function v(){clearInterval(h),h=null,r.textContent="Play",r.setAttribute("aria-label","Play")}r.onclick=()=>{if(h)return v();let s=+l.value>=23?5:+l.value;r.textContent="Pause",r.setAttribute("aria-label","Pause"),h=setInterval(()=>{a(s),s>=23&&v(),s++},s>=21?900:420)},l.oninput=()=>{v(),a(+l.value)},a(5),qe||new IntersectionObserver((s,u)=>{s[0].isIntersecting&&(u.disconnect(),r.click())},{threshold:.6}).observe(P("#pair"))})();var Ke=[["Right arm",.64,.26,.99,.01,.77,.26,.87,.19],["Upper body",.96,.03,.87,.1,.95,.04,.59,.39],["Right lower leg",.68,.14,.8,.21,.84,.16,.74,.26],["Right leg",.64,.07,.75,.21,.66,.13,.64,.29],["Both lower legs",.86,.11,.53,.24,.83,.23,.6,.29],["Lower body",.76,.27,.48,.31,.82,.23,.44,.16],["Entire body",.86,.08,.86,.19,.94,.03,.54,.22]],Qe=["Overall",.77,.19,.75,.26,.83,.19,.63,.3];function He(){let i=P("#chart"),o=[...Ke,Qe],e=i.clientWidth<620,c=[["Uncovering",1,"#11686a"],["Re-covering",3,"#c2702a"]],l=e?360:1064,f=e?118:150,r=e?34:44,t=34,a=e?l-f-44:(l-f-40)/2-24,h=t+o.length*r+30,v=e?h*2+20:h,s=`<svg viewBox="0 0 ${l} ${v}" xmlns="http://www.w3.org/2000/svg">`;c.forEach(([u,_,X],R)=>{let w=e?f:f+R*(a+64),j=e?R*(h+20):0;s+=`<text x="${e?0:w}" y="${j+14}" font-weight="600">${u} F\u2081</text>`,[0,.5,1].forEach(k=>{s+=`<line x1="${w+k*a}" x2="${w+k*a}" y1="${j+t-8}" y2="${j+h-22}" stroke="#e3e7e8"/><text class="m" x="${w+k*a}" y="${j+h-6}" text-anchor="middle">${k}</text>`}),o.forEach((k,D)=>{let I=j+t+D*r,q=D===o.length-1,z=k[_],n=k[_+1],p=k[_+4],y=e?12:16,A=I+10+y/2;s+=`<rect x="${w}" y="${I+10}" width="${z*a}" height="${y}" rx="${y/2}" fill="${X}" opacity="${q?1:.82}"/>`,s+=`<line x1="${w+Math.max(0,z-n)*a}" x2="${w+Math.min(1,z+n)*a}" y1="${A}" y2="${A}" stroke="#14181b" stroke-opacity=".35" stroke-width="1.5"/>`,s+=`<line x1="${w+p*a}" x2="${w+p*a}" y1="${I+5}" y2="${I+15+y}" stroke="#14181b" stroke-width="2.5"/>`,s+=`<text x="${w+a+8}" y="${A+4}" class="m">${z.toFixed(2)}</text>`,(e||R===0)&&(s+=`<text x="0" y="${A+4}"${q?' font-weight="600"':""}>${k[0]}</text>`)}),s+=`<line x1="0" x2="${l}" y1="${j+t+(o.length-1)*r+2}" y2="${j+t+(o.length-1)*r+2}" stroke="#cfd6d8"/>`}),i.innerHTML=s+'</svg><p class="legend center"><span class="lg"><span class="bar-key"></span> human study, mean \xB1 SD</span> <span class="lg"><span class="tick-key"></span> simulation</span></p>'}He();new ResizeObserver(()=>He()).observe(P("#chart"));var Me=P(".wall video");new IntersectionObserver(i=>{i[0].isIntersecting&&!qe?Me.play().catch(()=>{}):Me.pause()},{threshold:.3}).observe(Me);var Xe=P(".v3d");new IntersectionObserver(async(i,o)=>{if(i[0].isIntersecting){o.disconnect();try{await new Promise((e,c)=>{let l=document.createElement("script");l.src="static/js/viewer.js",l.onload=e,l.onerror=c,document.head.append(l)}),await window.__mountViewer(Xe)}catch(e){P(".v3d-loading").textContent="The 3D viewer needs WebGL, which this browser has turned off.",console.error(e)}}},{rootMargin:"400px"}).observe(Xe);P("[data-act=copy]").onclick=async i=>{try{await navigator.clipboard.writeText(P("#bib").textContent),i.target.textContent="Copied"}catch{i.target.textContent="Select the text to copy"}setTimeout(()=>i.target.textContent="Copy BibTeX",1800)};})();
