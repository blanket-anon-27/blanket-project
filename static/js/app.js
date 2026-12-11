(()=>{var M={hx:.44,hy:1.05},xe=[[0,-.88,0,-.84,.085,"head"],[0,-.66,0,-.3,.165,"chest"],[0,-.3,0,.04,.15,"abdomen"],[-.215,-.62,-.245,-.34,.048,"r_upperarm"],[-.245,-.34,-.255,-.08,.042,"r_forearm"],[-.255,-.08,-.255,-.01,.038,"r_hand"],[.215,-.62,.245,-.34,.048,"l_upperarm"],[.245,-.34,.255,-.08,.042,"l_forearm"],[.255,-.08,.255,-.01,.038,"l_hand"],[-.09,.04,-.11,.47,.082,"r_thigh"],[-.11,.47,-.12,.86,.058,"r_shin"],[-.12,.86,-.12,.94,.045,"r_foot"],[.09,.04,.11,.47,.082,"l_thigh"],[.11,.47,.12,.86,.058,"l_shin"],[.12,.86,.12,.94,.045,"l_foot"]],be=xe,pe={"Right arm":["r_upperarm","r_forearm","r_hand"],"Right lower leg":["r_shin","r_foot"],"Right leg":["r_thigh","r_shin","r_foot"],"Left arm":["l_upperarm","l_forearm","l_hand"],"Left lower leg":["l_shin","l_foot"],"Left leg":["l_thigh","l_shin","l_foot"],"Both lower legs":["r_shin","r_foot","l_shin","l_foot"],"Upper body":["chest","abdomen","r_upperarm","r_forearm","r_hand","l_upperarm","l_forearm","l_hand"],"Lower body":["r_thigh","r_shin","r_foot","l_thigh","l_shin","l_foot"],"Entire body":["chest","abdomen","r_upperarm","r_forearm","r_hand","l_upperarm","l_forearm","l_hand","r_thigh","r_shin","r_foot","l_thigh","l_shin","l_foot"]};function Ae(i,r,e){let[d,l,f,o]=e,t=f-d,a=o-l,c=t*t+a*a,v=c>0?((i-d)*t+(r-l)*a)/c:0;v=Math.max(0,Math.min(1,v));let s=d+v*t-i,u=l+v*a-r;return Math.sqrt(s*s+u*u)}var T={res:.01,nx:0,ny:0,h:null};(function(){T.nx=Math.round(2*M.hx/T.res)+1,T.ny=Math.round(2*M.hy/T.res)+1,T.h=new Float32Array(T.nx*T.ny);for(let r=0;r<T.ny;r++)for(let e=0;e<T.nx;e++){let d=-M.hx+e*T.res,l=-M.hy+r*T.res,f=0;for(let o of xe){let t=Ae(d,l,o),a=o[4];if(t<a){let c=o[5]==="chest"||o[5]==="abdomen"?.62:.95;f=Math.max(f,(a+Math.sqrt(a*a-t*t))*c)}}T.h[r*T.nx+e]=f}})();function ue(i,r){if(Math.abs(i)>M.hx||Math.abs(r)>M.hy)return-.55;let e=(i+M.hx)/T.res,d=(r+M.hy)/T.res,l=Math.min(T.nx-2,Math.max(0,Math.floor(e))),f=Math.min(T.ny-2,Math.max(0,Math.floor(d))),o=e-l,t=d-f,a=f*T.nx+l;return T.h[a]*(1-o)*(1-t)+T.h[a+1]*o*(1-t)+T.h[a+T.nx]*(1-o)*t+T.h[a+T.nx+1]*o*t}var re=(()=>{let i=[];for(let e=-M.hy;e<=M.hy;e+=.032)for(let d=-M.hx;d<=M.hx;d+=.032){let l=null,f=1e9;for(let o of xe){let t=Ae(d,e,o)/o[4];t<1&&t<f&&(f=t,l=o[5])}l&&i.push({x:d,y:e,z:ue(d,e),part:l})}return i})();function Re(){let o=new Float32Array(2730),t=new Float32Array(910*3),a=new Float32Array(910*3),c=1.25/25,v=1.7/34,s=[],u=(n,p)=>p*26+n;function _(){for(let n=0;n<35;n++)for(let p=0;p<26;p++){let y=u(p,n)*3;o[y]=-1.25/2+p*c,o[y+1]=-.75+n*v,o[y+2]=.32,a[y]=a[y+1]=a[y+2]=0}z.grip=null,z.time=0;for(let n=0;n<260;n++)X(1/60);for(let n=0;n<a.length;n++)a[n]=0}let B=(n,p,y)=>{let A=o[n*3]-o[p*3],$=o[n*3+1]-o[p*3+1];s.push([n,p,0,y])};for(let n=0;n<35;n++)for(let p=0;p<26;p++){if(p<25&&s.push([u(p,n),u(p+1,n),c,1]),n<34&&s.push([u(p,n),u(p,n+1),v,1]),p<25&&n<34){let y=Math.hypot(c,v);s.push([u(p,n),u(p+1,n+1),y,.7]),s.push([u(p+1,n),u(p,n+1),y,.7])}p<24&&s.push([u(p,n),u(p+2,n),2*c,.06]),n<33&&s.push([u(p,n),u(p,n+2),2*v,.06])}let R=[];for(let n=0;n<34;n++)for(let p=0;p<25;p++)R.push([u(p,n),u(p+1,n),u(p+1,n+1)]),R.push([u(p,n),u(p+1,n+1),u(p,n+1)]);let w=.038,j=w,k=new Map;function Y(){k.clear();for(let n=0;n<910;n++){let p=(Math.floor(t[n*3]/j)+512)*4096+(Math.floor(t[n*3+1]/j)+512),y=k.get(p);y||k.set(p,y=[]),y.push(n)}for(let n=0;n<910;n++){let p=Math.floor(t[n*3]/j)+512,y=Math.floor(t[n*3+1]/j)+512,A=n%26,$=n/26|0;for(let b=-1;b<=1;b++)for(let g=-1;g<=1;g++){let N=k.get((p+b)*4096+y+g);if(N)for(let E of N){if(E<=n)continue;let Q=E%26,U=E/26|0;if(Math.abs(A-Q)<=2&&Math.abs($-U)<=2)continue;let V=t[E*3]-t[n*3],q=t[E*3+1]-t[n*3+1],I=t[E*3+2]-t[n*3+2],D=V*V+q*q+I*I;if(D>=w*w||D<1e-12)continue;let G=Math.sqrt(D),h=(w-G)/G*.5,m=1;t[n*3]-=V*h*.3,t[n*3+1]-=q*h*.3,t[n*3+2]-=I*h*m,t[E*3]+=V*h*.3,t[E*3+1]+=q*h*.3,t[E*3+2]+=I*h*m}}}}function F(n,p){let y=t[n],A=t[n+1],$=ue(y,A)+.008;if(t[n+2]<$&&(t[n+2]=$,t[n]=o[n]+(t[n]-o[n])*p,t[n+1]=o[n+1]+(t[n+1]-o[n+1])*p),t[n+2]<0&&Math.abs(y)<=M.hx+.005&&Math.abs(A)<=M.hy+.005){let b=M.hx+.012-Math.abs(y),g=M.hy+.012-Math.abs(A);b<g?t[n]=Math.sign(y||1)*(M.hx+.012):t[n+1]=Math.sign(A||1)*(M.hy+.012)}}function X(n){let y=n/3;for(let A=0;A<3;A++){for(let b=0;b<910;b++){let g=b*3;a[g+2]-=9.81*y,t[g]=o[g]+a[g]*y,t[g+1]=o[g+1]+a[g+1]*y,t[g+2]=o[g+2]+a[g+2]*y}let $=z.grip;for(let b=0;b<4;b++){for(let g of s){let N=g[0]*3,E=g[1]*3,Q=t[E]-t[N],U=t[E+1]-t[N+1],V=t[E+2]-t[N+2],q=Math.sqrt(Q*Q+U*U+V*V)||1e-9,I=(q-g[2])/q*.5*g[3];g[3]<.5&&q<g[2]&&(I*=.15);let D=1,G=1;$&&(g[0]===$.idx?(D=0,G=2):g[1]===$.idx&&(G=0,D=2)),t[N]+=Q*I*D,t[N+1]+=U*I*D,t[N+2]+=V*I*D,t[E]-=Q*I*G,t[E+1]-=U*I*G,t[E+2]-=V*I*G}if($){let g=$.idx*3;t[g]=$.x,t[g+1]=$.y,t[g+2]=$.z}for(let g=0;g<910;g++)(!$||g!==$.idx)&&F(g*3,.35)}Y();for(let b=0;b<910;b++)(!$||b!==$.idx)&&F(b*3,.5);for(let b=0;b<910*3;b++)a[b]=(t[b]-o[b])/y*.985,o[b]=t[b]}z.time+=n}let z={NX:26,NY:35,n:910,p:o,tris:R,step:X,reset:_,grip:null,time:0};return _(),z}function Ce(i,r,e,d,l,f){let o=-1,t=-1e9;for(let s=0;s<i.n;s++){let u=i.p[s*3]-r,_=i.p[s*3+1]-e;u*u+_*_<.07*.07&&i.p[s*3+2]>t&&(t=i.p[s*3+2],o=s)}if(o<0)return null;let a=i.p[o*3+2],c=Math.hypot(d-r,l-e);return{idx:o,gx:r,gy:e,rx:d,ry:l,task:f,z0:a,t:0,lift:.5,move:Math.max(.6,c/.45),lower:.4,settle:1.6,done:!1}}function _e(i,r,e){r.t+=e;let{lift:d,move:l,lower:f}=r,o=r.t,t=(s,u)=>r.task==="recover"?.4:Math.max(.05,ue(s,u)+.055),a,c,v;if(o<d){let s=o/d;a=r.gx,c=r.gy,v=r.z0+(t(a,c)-r.z0)*s}else if(o<d+l){let s=(o-d)/l,u=s*s*(3-2*s);a=r.gx+(r.rx-r.gx)*u,c=r.gy+(r.ry-r.gy)*u,v=t(a,c)}else if(o<d+l+f){let s=(o-d-l)/f;a=r.rx,c=r.ry;let u=t(a,c),_=Math.max(.05,ue(a,c)+.05);v=r.task==="recover"?u:u+(_-u)*s}else{i.grip=null,r.releasedAt=r.releasedAt??o,o>d+l+f+r.settle&&(r.done=!0);return}i.grip={idx:r.idx,x:a,y:c,z:v}}function ge(i){let o=new Float32Array(16700).fill(-1),t=i.p;for(let a of i.tris){let c=t[a[0]*3],v=t[a[0]*3+1],s=t[a[0]*3+2],u=t[a[1]*3],_=t[a[1]*3+1],B=t[a[1]*3+2],R=t[a[2]*3],w=t[a[2]*3+1],j=t[a[2]*3+2],k=Math.max(0,Math.floor((Math.min(c,u,R)- -.75)/.015)),Y=Math.min(99,Math.ceil((Math.max(c,u,R)- -.75)/.015)),F=Math.max(0,Math.floor((Math.min(v,_,w)- -1.25)/.015)),X=Math.min(166,Math.ceil((Math.max(v,_,w)- -1.25)/.015)),z=(_-w)*(c-R)+(R-u)*(v-w);if(!(Math.abs(z)<1e-10))for(let n=F;n<=X;n++)for(let p=k;p<=Y;p++){let y=-.75+(p+.5)*.015,A=-1.25+(n+.5)*.015,$=((_-w)*(y-R)+(R-u)*(A-w))/z,b=((w-v)*(y-R)+(c-R)*(A-w))/z,g=1-$-b;if($<-.02||b<-.02||g<-.02)continue;let N=$*s+b*B+g*j,E=n*100+p;N>o[E]&&(o[E]=N)}}return re.map(a=>{let c=Math.floor((a.x- -.75)/.015),v=Math.floor((a.y- -1.25)/.015),s=o[v*100+c];return s>a.z-.01&&s>-.5})}function we(i){let r=i.p,e=1e9,d=1e9,l=-1e9,f=-1e9;for(let s=0;s<i.n;s++)e=Math.min(e,r[s*3]),l=Math.max(l,r[s*3]),d=Math.min(d,r[s*3+1]),f=Math.max(f,r[s*3+1]);let o=.05;e-=o,d-=o;let t=Math.ceil((l+o-e)/o),a=Math.ceil((f+o-d)/o),c=new Map;for(let s=0;s<i.n;s++){let u=Math.floor((r[s*3]-e)/o)*1e4+Math.floor((r[s*3+1]-d)/o);c.set(u,(c.get(u)||0)+1)}let v=0;for(let s of c.values()){let u=s/i.n;v-=u*Math.log(u)}return v/Math.log(t*a)}function Pe(i,r){let e=new Set(pe[r]),d=0,l=0,f=0,o=0;re.forEach((c,v)=>{c.part!=="head"&&(e.has(c.part)?(o++,i[v]?l++:d++):i[v]||f++)});let t=o/re.length,a=0;for(let c=1;c<=f;c++)a+=Math.min(t*c,1);return d/(d+.5*(a+l)||1)}function ze(i,r){let e=0,d=0,l=0,f=0;re.forEach((a,c)=>{a.part!=="head"&&(i[c]?r[c]||l++:(f++,r[c]?e++:d++))});let o=f/re.length,t=0;for(let a=1;a<=l;a++)t+=Math.min(o*a,1);return f?e/(e+.5*(t+d)):1}var ee=(i,r=document)=>r.querySelector(i);function Ne(i){let r=ee("canvas",i),e=r.getContext("2d"),d={H:ee("[data-out=H]",i),fu:ee("[data-out=fu]",i),fr:ee("[data-out=fr]",i),hint:ee("[data-out=hint]",i)},l=ee("[data-target]",i);Object.keys(pe).forEach(h=>{let m=document.createElement("option");m.textContent=h,l.append(m)}),l.value="Both lower legs";let f=Re(),o="uncover",t=null,a=null,c=null,v=ge(f),s=we(f),u=0,_=null,B=null,R=!0,w=!1,j=matchMedia("(prefers-reduced-motion: reduce)").matches,k=300,Y=0,F=0,X=1;function z(){X=Math.min(2,window.devicePixelRatio||1);let h=r.clientWidth,m=r.clientHeight;r.width=h*X,r.height=m*X,w=m>h;let S=2*M.hy+.45,L=2*M.hx+.62;k=w?Math.min(m/S,h/L):Math.min(h/S,m/L),Y=h/2,F=m/2}let n=(h,m)=>w?[Y+h*k,F+m*k]:[Y-m*k,F+h*k],p=(h,m)=>w?[(h-Y)/k,(m-F)/k]:[(m-F)/k,-(h-Y)/k];function y(h,m){let[S,L]=[n(h[0],h[1]),n(h[2],h[3])];e.lineCap="round",e.strokeStyle=m,e.lineWidth=2*h[4]*k,e.beginPath(),e.moveTo(...S),e.lineTo(...L),e.stroke()}function A(){let h=r.clientWidth,m=r.clientHeight;e.setTransform(X,0,0,X,0,0),e.clearRect(0,0,h,m);let S=n(-M.hx,-M.hy),L=n(M.hx,M.hy),J=Math.min(S[0],L[0]),ce=Math.min(S[1],L[1]),he=Math.abs(L[0]-S[0]),te=Math.abs(L[1]-S[1]);e.fillStyle="#e9edee",$(J-10,ce-10,he+20,te+20,18),e.fill(),e.fillStyle="#ffffff",$(J,ce,he,te,12),e.fill();let H=n(-.3,-1),ne=n(.3,-.74);e.fillStyle="#f3f5f5",$(Math.min(H[0],ne[0]),Math.min(H[1],ne[1]),Math.abs(ne[0]-H[0]),Math.abs(ne[1]-H[1]),14),e.fill();let se=new Set(pe[l.value]);for(let x of be)y(x,"#d8c3ad");for(let x of be)se.has(x[5])&&y([x[0],x[1],x[2],x[3],x[4]*.55,x[5]],"#e3a36a");let W=f.p,oe=f.tris.map(x=>[x,(W[x[0]*3+2]+W[x[1]*3+2]+W[x[2]*3+2])/3]);oe.sort((x,C)=>x[1]-C[1]);for(let[x]of oe){let C=[W[x[0]*3],W[x[0]*3+1],W[x[0]*3+2]],O=[W[x[1]*3],W[x[1]*3+1],W[x[1]*3+2]],Z=[W[x[2]*3],W[x[2]*3+1],W[x[2]*3+2]],de=O[0]-C[0],fe=O[1]-C[1],Se=O[2]-C[2],$e=Z[0]-C[0],Te=Z[1]-C[1],Ee=Z[2]-C[2],ie=fe*Ee-Se*Te,le=Se*$e-de*Ee,ae=de*Te-fe*$e,ve=Math.hypot(ie,le,ae)||1;ie/=ve,le/=ve,ae/=ve,ae<0&&(ie=-ie,le=-le,ae=-ae);let qe=Math.max(0,.35*ie-.45*le+.82*ae),He=Math.max(0,Math.min(1,(C[2]+O[2]+Z[2])/3/.3)),ye=.52+.48*qe+.1*He;e.fillStyle=`rgb(${17*ye+8|0},${104*ye+6|0},${106*ye+8|0})`,e.beginPath(),e.moveTo(...n(C[0],C[1])),e.lineTo(...n(O[0],O[1])),e.lineTo(...n(Z[0],Z[1])),e.closePath(),e.fill(),e.strokeStyle=e.fillStyle,e.lineWidth=.8,e.stroke()}R&&re.forEach((x,C)=>{if(v[C]||x.part==="head")return;let[O,Z]=n(x.x,x.y),de=se.has(x.part),fe=o!=="uncover"&&c&&!c[C];e.fillStyle=o==="uncover"?de?"#c2702a":"#c0392b":fe?"#c2702a":"#c0392b",e.beginPath(),e.arc(O,Z,Math.max(2,k*.008),0,7),e.fill()});let K=f.grip;if(a&&b(a.gx,a.gy,a.rx,a.ry,o==="uncover"?"#11686a":"#c2702a",!0),t&&!t.done&&b(t.gx,t.gy,t.rx,t.ry,t.task==="uncover"?"#11686a":"#c2702a",!1,.35),K){let[x,C]=n(K.x,K.y),O=9+K.z*40;e.fillStyle="rgba(20,24,27,0.18)",e.beginPath(),e.arc(x+K.z*30,C+K.z*30,O,0,7),e.fill(),e.fillStyle="#14181b",e.beginPath(),e.arc(x,C,O*.55,0,7),e.fill(),e.strokeStyle="#fff",e.lineWidth=2,e.beginPath(),e.arc(x,C,O*.55,0,7),e.stroke()}e.fillStyle="#7b858b",e.font="500 12px Inter, sans-serif",e.textAlign="center";let ke=n(0,-1.18);e.fillText("head",ke[0],ke[1]+4)}function $(h,m,S,L,J){e.beginPath(),e.roundRect?e.roundRect(h,m,S,L,J):e.rect(h,m,S,L)}function b(h,m,S,L,J,ce,he=1){let te=n(h,m),H=n(S,L);e.globalAlpha=he,e.strokeStyle=J,e.fillStyle=J,e.lineWidth=3,e.setLineDash(ce?[7,6]:[]),e.beginPath(),e.moveTo(...te),e.lineTo(...H),e.stroke(),e.setLineDash([]),e.beginPath(),e.arc(...te,7,0,7),e.fillStyle="#fff",e.fill(),e.lineWidth=3,e.stroke();let ne=H[0]-te[0],se=H[1]-te[1],W=Math.hypot(ne,se)||1,oe=ne/W,K=se/W;e.fillStyle=J,e.beginPath(),e.moveTo(...H),e.lineTo(H[0]-oe*14-K*7,H[1]-K*14+oe*7),e.lineTo(H[0]-oe*14+K*7,H[1]-K*14-oe*7),e.fill(),e.globalAlpha=1}function g(){v=ge(f),s=we(f),d.H.textContent=s.toFixed(3),o!=="uncover"&&c&&(_=Pe(c,l.value)),o==="done"&&(B=ze(c,v)),d.fu.textContent=_==null?"\u2013":_.toFixed(2),d.fr.textContent=B==null?"\u2013":B.toFixed(2),i.dataset.stage=o}function N(){d.hint.textContent=t&&!t.done?t.task==="uncover"?"Uncovering\u2026":"Re-covering\u2026":o==="uncover"?"Drag from the grasp point to the release point to uncover the highlighted target.":o==="recover"?"Drag again to re-cover the exposed area. The gripper takes the top layer and lifts it.":"Done. Reset to try another pair of pulls."}function E(h){let m=r.getBoundingClientRect();return p(h.clientX-m.left,h.clientY-m.top)}r.addEventListener("pointerdown",h=>{if(t&&!t.done||o==="done")return;let[m,S]=E(h);Math.abs(m)>.7||Math.abs(S)>1.3||(a={gx:m,gy:S,rx:m,ry:S},r.setPointerCapture(h.pointerId))}),r.addEventListener("pointermove",h=>{if(!a)return;let[m,S]=E(h);a.rx=Q(m,-M.hx,M.hx),a.ry=Q(S,-M.hy,M.hy)}),r.addEventListener("pointerup",()=>{if(!a)return;let h=a;a=null,!(Math.hypot(h.rx-h.gx,h.ry-h.gy)<.08)&&U(h.gx,h.gy,h.rx,h.ry)});let Q=(h,m,S)=>Math.max(m,Math.min(S,h));function U(h,m,S,L){let J=Ce(f,h,m,S,L,o==="uncover"?"uncover":"recover");if(!J){d.hint.textContent="Start the drag on the blanket so the gripper has cloth to grasp.";return}t=J,N()}ee("[data-act=reset]",i).onclick=()=>{f.reset(),o="uncover",t=null,c=null,_=B=null,g(),N()};let V={both:[[0,.92,0,.3],[0,.38,0,.88]]};i.querySelectorAll("[data-example]").forEach(h=>h.onclick=()=>{let[m,S]=V[h.dataset.example];f.reset(),o="uncover",c=null,_=B=null,l.value="Both lower legs",g(),U(...m),q=()=>U(...S)}),ee("[data-act=points]",i).onchange=h=>{R=h.target.checked},l.onchange=()=>{o==="uncover"&&g()};let q=null,I=performance.now(),D=!0;new IntersectionObserver(h=>{D=h[0].isIntersecting}).observe(r);function G(h){let m=Math.min(.03333333333333333,(h-I)/1e3);if(I=h,D){if(t&&!t.done&&(_e(f,t,1/60),f.step(1/60),j||(_e(f,t,1/60),f.step(1/60)),t.done&&(t.task==="uncover"?(v=ge(f),c=v.slice(),o="recover"):o="done",t=null,g(),N(),q))){let S=q;q=null,setTimeout(S,500)}h-u>220&&(u=h,g()),A()}requestAnimationFrame(G)}new ResizeObserver(z).observe(r),z(),g(),N(),requestAnimationFrame(G),i._sandbox={sim:f,start:U,get stage(){return o},get fu(){return _},get fr(){return B}}}var je=[{id:"title",start:0},{id:"motivation",start:7.59},{id:"problem",start:28.41},{id:"approach",start:48.05},{id:"dynamics",start:64.41},{id:"entropy",start:85.97},{id:"finetune",start:129.27},{id:"real",start:160.2},{id:"human",start:176.54},{id:"conclusion",start:204.38}];var Le={"0":["init_bed","blanket_drop","blanket_drop","blanket_drop","blanket_drop","uncover_initial","uncover_translate","uncover_translate","uncover_translate","uncover_translate","uncover_translate","uncover_translate","uncover_translate","uncover_translate","uncover_pre_release_settle","uncover_intermediate","recover_lift","recover_translate","recover_translate","recover_translate","recover_translate","recover_pre_release_settle","recover_release","recover_final"],"200":["init_bed","blanket_drop","blanket_drop","blanket_drop","blanket_drop","uncover_initial","uncover_translate","uncover_translate","uncover_translate","uncover_translate","uncover_translate","uncover_translate","uncover_translate","uncover_translate","uncover_release","uncover_intermediate","recover_lift","recover_translate","recover_translate","recover_translate","recover_translate","recover_pre_release_settle","recover_release","recover_final"]};var Fe=`WEBVTT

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

`;(function(){let r=document.getElementById("film");if(!r||!window.VTTCue)return;let e=r.addTextTrack("subtitles","English","en");e.mode="showing";let d=l=>{let[f,o,t]=l.split(":");return+f*3600+ +o*60+parseFloat(t)};Fe.split(/\r?\n\r?\n/).forEach(l=>{let f=l.trim().split(/\r?\n/),o=f.findIndex(c=>c.includes("-->"));if(o<0)return;let[t,a]=f[o].split("-->").map(c=>c.trim().split(" ")[0]);e.addCue(new VTTCue(d(t),d(a),f.slice(o+1).join(`
`)))})})();var P=(i,r=document)=>r.querySelector(i),Ie=(i,r=document)=>[...r.querySelectorAll(i)],Be=matchMedia("(prefers-reduced-motion: reduce)").matches,Ue=P(".bar");addEventListener("scroll",()=>Ue.classList.toggle("scrolled",scrollY>260),{passive:!0});var Ve={title:"Title",motivation:"Motivation",problem:"Problem",approach:"Approach",dynamics:"Dynamics",entropy:"Entropy",finetune:"Fine-tuning",real:"Real robot",human:"Human study",conclusion:"Takeaway"},me=P("#film");Promise.resolve(je).then(i=>{let r=P("#chapters");i.forEach(e=>{let d=document.createElement("li"),l=document.createElement("button"),f=Math.floor(e.start/60),o=String(Math.floor(e.start%60)).padStart(2,"0");l.type="button",l.textContent=`${f}:${o} ${Ve[e.id]}`,l.dataset.t=e.start,l.onclick=()=>{me.currentTime=e.start+.05,me.play()},d.append(l),r.append(d)}),me.addEventListener("timeupdate",()=>{let e=null;for(let d of Ie("button",r))me.currentTime+.1>=+d.dataset.t&&(e=d);Ie("button",r).forEach(d=>d.setAttribute("aria-current",String(d===e)))})});Ne(P(".sandbox"));(async()=>{let i=Le,r=P('#pair img[data-w="200"]'),e=P('#pair img[data-w="0"]'),d=P("#pair .drag-mark"),l=P("[data-act=scrub]"),f=P("[data-out=phase]"),o=P("[data-act=play]"),t=s=>({uncover_initial:"Before uncovering",uncover_translate:"Uncovering",uncover_pre_release_settle:"Uncovering: release",uncover_release:"Uncovering: release",uncover_intermediate:"After uncovering",recover_lift:"Re-covering: lift",recover_translate:"Re-covering",recover_pre_release_settle:"Re-covering: settle",recover_release:"Re-covering: release"})[s]||s;for(let s=5;s<23;s++)for(let u of[0,200]){let _=new Image;_.src=`static/img/sim/w${u}_${String(s).padStart(2,"0")}.jpg`}function a(s){let u=s>=23,_=Math.min(22,s),B=String(_).padStart(2,"0");r.src=`static/img/sim/w200_${B}.jpg`,e.src=u?"static/img/sim/w0_end.jpg":`static/img/sim/w0_${B}.jpg`,r.alt=`\u03B3 = 200, ${t(i[200][_])}`,e.alt=u?"\u03B3 = 0 re-covering endpoint: cloth dragged across the chest":`\u03B3 = 0, ${t(i[0][_])}`,d.hidden=!u,f.textContent=u?"Re-covering endpoint":t(i[0][_]),l.value=s}let c=null;function v(){clearInterval(c),c=null,o.textContent="Play",o.setAttribute("aria-label","Play")}o.onclick=()=>{if(c)return v();let s=+l.value>=23?5:+l.value;o.textContent="Pause",o.setAttribute("aria-label","Pause"),c=setInterval(()=>{a(s),s>=23&&v(),s++},s>=21?900:420)},l.oninput=()=>{v(),a(+l.value)},a(5),Be||new IntersectionObserver((s,u)=>{s[0].isIntersecting&&(u.disconnect(),o.click())},{threshold:.6}).observe(P("#pair"))})();var Ge=[["Right arm",.64,.26,.99,.01,.77,.26,.87,.19],["Upper body",.96,.03,.87,.1,.95,.04,.59,.39],["Right lower leg",.68,.14,.8,.21,.84,.16,.74,.26],["Right leg",.64,.07,.75,.21,.66,.13,.64,.29],["Both lower legs",.86,.11,.53,.24,.83,.23,.6,.29],["Lower body",.76,.27,.48,.31,.82,.23,.44,.16],["Entire body",.86,.08,.86,.19,.94,.03,.54,.22]],Je=["Overall",.77,.19,.75,.26,.83,.19,.63,.3];function Xe(){let i=P("#chart"),r=[...Ge,Je],e=i.clientWidth<620,d=[["Uncovering",1,"#11686a"],["Re-covering",3,"#c2702a"]],l=e?360:1064,f=e?118:150,o=e?34:44,t=34,a=e?l-f-44:(l-f-40)/2-24,c=t+r.length*o+30,v=e?c*2+20:c,s=`<svg viewBox="0 0 ${l} ${v}" xmlns="http://www.w3.org/2000/svg">`;d.forEach(([u,_,B],R)=>{let w=e?f:f+R*(a+64),j=e?R*(c+20):0;s+=`<text x="${e?0:w}" y="${j+14}" font-weight="600">${u} F\u2081</text>`,[0,.5,1].forEach(k=>{s+=`<line x1="${w+k*a}" x2="${w+k*a}" y1="${j+t-8}" y2="${j+c-22}" stroke="#e3e7e8"/><text class="m" x="${w+k*a}" y="${j+c-6}" text-anchor="middle">${k}</text>`}),r.forEach((k,Y)=>{let F=j+t+Y*o,X=Y===r.length-1,z=k[_],n=k[_+1],p=k[_+4],y=e?12:16,A=F+10+y/2;s+=`<rect x="${w}" y="${F+10}" width="${z*a}" height="${y}" rx="${y/2}" fill="${B}" opacity="${X?1:.82}"/>`,s+=`<line x1="${w+Math.max(0,z-n)*a}" x2="${w+Math.min(1,z+n)*a}" y1="${A}" y2="${A}" stroke="#14181b" stroke-opacity=".35" stroke-width="1.5"/>`,s+=`<line x1="${w+p*a}" x2="${w+p*a}" y1="${F+5}" y2="${F+15+y}" stroke="#14181b" stroke-width="2.5"/>`,s+=`<text x="${w+a+8}" y="${A+4}" class="m">${z.toFixed(2)}</text>`,(e||R===0)&&(s+=`<text x="0" y="${A+4}"${X?' font-weight="600"':""}>${k[0]}</text>`)}),s+=`<line x1="0" x2="${l}" y1="${j+t+(r.length-1)*o+2}" y2="${j+t+(r.length-1)*o+2}" stroke="#cfd6d8"/>`}),i.innerHTML=s+'</svg><p class="legend center"><span class="lg"><span class="bar-key"></span> human study, mean \xB1 SD</span> <span class="lg"><span class="tick-key"></span> simulation</span></p>'}Xe();new ResizeObserver(()=>Xe()).observe(P("#chart"));var Me=P(".wall video");new IntersectionObserver(i=>{i[0].isIntersecting&&!Be?Me.play().catch(()=>{}):Me.pause()},{threshold:.3}).observe(Me);var We=P(".v3d");new IntersectionObserver(async(i,r)=>{if(i[0].isIntersecting){r.disconnect();try{await new Promise((e,d)=>{let l=document.createElement("script");l.src="static/js/viewer.js",l.onload=e,l.onerror=d,document.head.append(l)}),await window.__mountViewer(We)}catch(e){P(".v3d-loading").textContent="The 3D viewer needs WebGL, which this browser has turned off.",console.error(e)}}},{rootMargin:"400px"}).observe(We);P("[data-act=copy]").onclick=async i=>{try{await navigator.clipboard.writeText(P("#bib").textContent),i.target.textContent="Copied"}catch{i.target.textContent="Select the text to copy"}setTimeout(()=>i.target.textContent="Copy BibTeX",1800)};})();
