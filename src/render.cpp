#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <vector>
#include <algorithm>
#include <cstdint>
using namespace std; typedef float F;
struct V{F x,y,z;V(F a=0):x(a),y(a),z(a){}V(F a,F b,F c):x(a),y(b),z(c){}};
static inline V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};}static inline V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};}
static inline V operator*(V a,V b){return{a.x*b.x,a.y*b.y,a.z*b.z};}static inline V operator*(V a,F s){return{a.x*s,a.y*s,a.z*s};}
static inline F dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static inline F len(V a){return sqrtf(dot(a,a));}static inline V nrm(V a){return a*(1/len(a));}
static inline V crs(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
static inline F cl(F x,F a=0,F b=1){return x<a?a:x>b?b:x;}static inline F ss(F a,F b,F x){x=cl((x-a)/(b-a));return x*x*(3-2*x);}static inline F mx(F a,F b,F t){return a+(b-a)*t;}
static inline F L2(F a,F b){return sqrtf(a*a+b*b);}
static F smin(F a,F b,F k){F h=cl(.5f+.5f*(b-a)/k);return mx(b,a,h)-k*h*(1-h);}
static V ry(V p,F a){F c=cosf(a),s=sinf(a);return{c*p.x-s*p.z,p.y,s*p.x+c*p.z};}static V rx(V p,F a){F c=cosf(a),s=sinf(a);return{p.x,c*p.y-s*p.z,s*p.y+c*p.z};}static V rz(V p,F a){F c=cosf(a),s=sinf(a);return{c*p.x-s*p.y,s*p.x+c*p.y,p.z};}
static F box(V p,V b,F r=.02f){V q{fabsf(p.x)-b.x+r,fabsf(p.y)-b.y+r,fabsf(p.z)-b.z+r};V m{max(q.x,0.f),max(q.y,0.f),max(q.z,0.f)};return len(m)+min(max(q.x,max(q.y,q.z)),0.f)-r;}
static F cyl(V p,F r,F h,F e=.02f){F a=L2(p.x,p.z)-r+e,b=fabsf(p.y)-h+e;return min(max(a,b),0.f)+L2(max(a,0.f),max(b,0.f))-e;}
static F cap(V p,V a,V b,F r0,F r1){V q=p-a,d=b-a;F t=cl(dot(q,d)/dot(d,d));return(len(q-d*t)-mx(r0,r1,t))*.95f;}
static F prof(F y,const F(*P)[2],int n){if(y<=P[0][0])return P[0][1];for(int i=0;i<n-1;i++)if(y<P[i+1][0]){return mx(P[i][1],P[i+1][1],ss(P[i][0],P[i+1][0],y));}return P[n-1][1];}
enum{BG,UL,WH,LA,ES,PNT,SCR};
static int K;struct H{F d;int m;};
static inline void u(H&h,F d,int m){if(d<h.d){h.d=d;h.m=m;}}
static H map(V p){H h{smin(p.y,p.z+2.6f,1.2f),BG};V q;
 // 물체 주변만 계산
 F bb=box(p-V(0,1,0),V(1.7f,1.25f,1.5f));if(bb>.35f){u(h,bb,BG);return h;}
 switch(K){
 case 0:{q=ry(p,.35f);V a=q-V(.3f,1.18f,-.28f);u(h,cyl(rx(a,1.5708f),.62f,.09f,.025f),LA);
  V b=q-V(-.38f,.62f,.02f);u(h,box(b,V(.5f,.62f,.09f),.025f),WH);
  V c=q-V(.32f,0,.42f);F t=max(max(c.x-.52f,-c.y),(( -c.x*.94f+c.y*1.04f)-.49f)/1.4f);t=max(t,fabsf(c.z)-.09f);u(h,t*.95f-.012f,ES);break;}
 case 1:{q=ry(p,-.62f);u(h,box(q-V(0,.8f,0),V(.56f,.075f,.54f),.07f),UL);V b=rx(q-V(0,1.42f,-.56f),.16f);F bend=.16f*b.x*b.x;b.z+= -bend;u(h,box(b,V(.56f,.36f,.055f),.05f)*.9f,UL);
  for(int i=-1;i<2;i+=2){u(h,cap(q,V(.44f*i,.76f,.42f),V(.52f*i,.02f,.52f),.04f,.026f),ES);u(h,cap(q,V(.42f*i,.76f,-.42f),V(.5f*i,.02f,-.56f),.04f,.026f),ES);u(h,cap(q,V(.36f*i,.8f,-.5f),V(.36f*i,1.3f,-.6f),.026f,.026f),ES);}break;}
 case 2:{q=ry(p,.42f)-V(-.28f,0,-.2f);F o=min(L2(q.x,q.y-1.12f)-.68f,max(fabsf(q.x)-.68f,q.y-1.12f)),in=min(L2(q.x,q.y-1.12f)-.42f,max(fabsf(q.x)-.42f,q.y-1.12f));F a=max(max(o,-in),max(fabsf(q.z)-.3f,-q.y));u(h,a*.96f-.012f,WH);
  for(int i=0;i<4;i++)u(h,box(q-V(.5f+.21f*i-.0f,.13f*(i+1)*.5f*1.35f,.62f),V(.115f+.0f,.13f*(i+1)*.5f*1.35f,.32f),.012f),LA);
  u(h,len(q-V(1.13f,.702f+.2f,.62f))-.2f,UL);break;}
 case 3:{q=ry(p,.3f);F a=atan2f(q.z,q.x);static const F S[][2]={{.12f,.86f},{.6f,.52f},{1.06f,.17f},{1.32f,.24f},{1.52f,.285f},{1.7f,.25f}};F y=q.y,r=prof(y,S,6),pl=ss(1.06f,.2f,y);F R=L2(q.x,q.z*(y>1.06f?mx(1.f,1.35f,ss(1.06f,1.4f,y)):1));
  F d=R-r-pl*.075f*sinf(a*13+sinf(a*3)*.8f+y*1.2f)-.012f*sinf(y*26)*ss(1.16f,1.06f,y)*ss(.98f,1.06f,y);F top=1.58f+.1f*cosf(2*a+0.f)-.13f*ss(.2f,0.f,fabsf(q.x))*(q.z>0);d=max(d,max(y-top,.12f-y));u(h,d*.55f,UL);
  u(h,cap(q,V(0,0,0),V(0,1.95f,0),.018f,.018f),ES);u(h,cyl(q-V(0,.02f,0),.3f,.02f,.01f),ES);u(h,len(q-V(0,1.95f,0))-.045f,LA);break;}
 case 4:{static const F S[][2]={{.03f,.3f},{.62f,.66f},{.95f,.56f},{1.3f,.17f},{1.58f,.17f},{1.74f,.29f}};F R=L2(p.x,p.z),y=p.y,r=prof(y,S,6);F d=max(fabsf(R-r+.02f)-.022f,y-1.74f);d=max(d,-y+.02f);if(y<1.2f)d=max(R-r,.02f-y);u(h,d*.55f,WH);
  F bd=max(R-r-.004f,fabsf(y-.62f)-.12f);u(h,bd*.6f,UL);break;}
 case 5:{q=ry(p,-.36f);V c=rx(q-V(0,1.16f,.02f),.16f);u(h,box(c,V(.72f,.55f,.035f),.012f),c.z>.02f&&fabsf(c.x)<.7f&&fabsf(c.y)<.53f?PNT:WH);
  u(h,box(rx(q-V(0,.56f,.12f),.16f),V(.6f,.028f,.07f),.01f),ES);for(int i=-1;i<2;i+=2)u(h,cap(q,V(.12f*i,1.98f,-.16f),V(.6f*i,.02f,.24f),.03f,.03f),ES);u(h,cap(q,V(0,1.9f,-.2f),V(0,.02f,-.85f),.03f,.03f),ES);break;}
 case 6:{q=rx(ry(p,.3f)-V(-.05f,.8f,0),.62f);bool f=q.z>.02f&&fabsf(q.x)<.72f&&fabsf(q.y)<.52f;u(h,box(q,V(.86f,.64f,.04f),.035f),f?SCR:ES);
  u(h,cap(q,V(.32f,-.02f,.07f),V(.36f,.0f,.12f),.008f,.03f),ES);u(h,cap(q,V(.36f,.0f,.12f),V(.86f,.42f,.78f),.042f,.042f),WH);u(h,box(rx(ry(p,.3f)-V(0,.24f,-.3f),-.35f),V(.3f,.3f,.02f)),ES);break;}
 case 7:{q=rz(ry(p,.28f)-V(0,1.55f,0),0);u(h,box(q,V(1.02f,.1f,.045f)),LA);u(h,box(q-V(-.92f,-.36f,0),V(.1f,.46f,.045f)),LA);F j=max(box(q-V(-.8f,-.62f,0),V(.1f,.2f,.04f)),0.f);(void)j;
  u(h,box(q-V(.22f,.0f,0),V(.24f,.17f,.075f)),ES);u(h,box(q-V(.08f,-.36f,0),V(.1f,.46f,.045f)),ES);u(h,len(q-V(-.42f,-.55f,0))-.4f,UL);
  for(int i=0;i<7;i++)u(h,box(q-V(.55f+.065f*i,.06f-(i%2?.0f:.015f),.045f),V(.007f,i%2?.025f:.04f,.006f),.002f),ES);
  u(h,box(q-V(-.42f,-1.25f,0),V(.34f,.3f,.3f)),WH);break;}
 case 8:{q=rx(ry(p,.5f)-V(0,1.0f,0),.0f);q=ry(rx(ry(q,-.5f),-.5f),.5f);V b=q;b.y+=.3f;u(h,box(b,V(.98f,.05f,.8f)),LA);
  auto w=[&](F x,F z,F a,F c){u(h,box(b-V(x,.3f,z),V(a,.28f,c),.01f),WH);};w(-.94f,0,.04f,.8f);w(0,-.76f,.98f,.04f);w(.94f,-.3f,.04f,.5f);w(-.1f,-.36f,.04f,.4f);w(-.62f,.1f,.32f,.04f);w(.62f,.16f,.32f,.04f);
  u(h,box(b-V(.45f,.14f,-.42f),V(.26f,.1f,.2f),.03f),UL);u(h,cyl(b-V(-.5f,.12f,.45f),.17f,.09f),UL);u(h,cyl(b-V(.5f,.2f,.5f),.1f,.16f),ES);break;}
 case 9:{q=ry(p,.3f)-V(-.22f,0,0);for(int i=0;i<2;i++)u(h,cyl(q-V(0,.09f+1.26f*i,0),.48f,.085f,.03f),LA);F w=.012f*sinf((q.y+.03f*sinf(atan2f(q.z,q.x)))*75);u(h,(cyl(q-V(0,.72f,0),.4f,.56f,.05f)-w)*.7f,UL);
  V n0(.72f,.02f,.35f),n1(.98f,1.85f,.1f);F nd=cap(q,n0,n1,.008f,.026f);V e=q-V(.968f,1.74f,.11f);nd=max(nd,-(L2(e.x,e.y*.35f)-.011f));u(h,nd,WH);
  V pr=V(.3f,1.05f,.3f);for(int i=1;i<=14;i++){F t=i/14.f;F s=1-t;V a=V(.3f,1.05f,.3f)*(s*s*s)+V(.75f,.2f,1.f)*(3*s*s*t)+V(.6f,1.5f,.6f)*(3*s*t*t)+V(.968f,1.74f,.11f)*(t*t*t);u(h,cap(q,pr,a,.011f,.011f),UL);pr=a;}break;}
 case 10:{u(h,cyl(p-V(0,.52f,0),1.02f,.06f,.03f),ES);u(h,cyl(p-V(0,.24f,0),.22f,.25f),LA);static const F S[][2]={{.58f,.3f},{.8f,.5f},{1.1f,.62f},{1.32f,.56f},{1.45f,.6f}};F y=p.y,R=L2(p.x,p.z),r=prof(y,S,5)+.009f*sinf(y*62);F o=max(R-r,max(y-1.45f,.58f-y)),in=max(R-r+.06f,.66f-y);u(h,max(o,-in)*.6f,UL);break;}
 case 11:{q=p;V a(-.12f,.13f,.36f),b(.85f,1.8f,-.3f);V d=nrm(b-a);u(h,cap(q,a+d*.52f,b,.075f,.035f),WH);u(h,cap(q,a+d*.3f,a+d*.54f,.085f,.085f),LA);u(h,cap(q,a,a+d*.32f,.018f,.1f),UL);
  F x=q.x+.1f,z=q.z-.42f;F wv=.09f*sinf(x*3.2f);F sm=L2(max(fabsf(x+.15f)-.75f,0.f),z+wv)-.24f-.025f*sinf(x*9);F hh=.075f+.03f*sinf((z+wv)*46)*ss(.3f,0.f,fabsf(z+wv))+.05f*ss(.4f,0.f,len(q-a));F pd=smin(1,max(sm,q.y-hh),.01f);pd=-smin(-sm,-(q.y-hh),.07f);u(h,pd*.6f,UL);break;}
 case 12:{u(h,len(p-V(-.45f,.42f,.55f))-.42f,UL);q=ry(p-V(.42f,.45f,.12f),.6f);u(h,box(q,V(.45f,.45f,.45f),.015f),WH);
  V c=p-V(.42f,.9f,.1f);F R=L2(c.x,c.z);u(h,max((R*.93f+c.y*.37f)-.34f*.93f,-c.y)*.95f,LA);u(h,cyl(p-V(-.42f,.8f,-.42f),.3f,.8f,.015f),WH);break;}
 case 13:{q=rx(ry(p-V(-.05f,.82f,0),.55f),.12f);F R=L2(q.x,q.y)-.58f;u(h,L2(R,q.z)-.22f,UL);u(h,len(p-V(.78f,.27f,.62f))-.27f,LA);u(h,box(ry(p-V(-.75f,.2f,-.55f),.4f),V(.3f,.2f,.3f),.015f),WH);break;}
 case 14:{auto e=[&](V c,V r,int m){V w=p-c;F k0=len(V(w.x/r.x,w.y/r.y,w.z/r.z)),k1=len(V(w.x/(r.x*r.x),w.y/(r.y*r.y),w.z/(r.z*r.z)));u(h,k0*(k0-1)/max(k1,.001f)*.8f,m);};
  e(V(0,.27f,0),V(.92f,.27f,.7f),ES);e(V(.08f,.74f,0),V(.68f,.22f,.52f),WH);e(V(-.06f,1.13f,.02f),V(.5f,.19f,.4f),UL);e(V(.05f,1.45f,0),V(.33f,.15f,.28f),LA);e(V(0,1.71f,0),V(.17f,.12f,.15f),WH);break;}
 case 15:{q=ry(p,.38f);const int m[4]={UL,WH,LA,ES};for(int i=0;i<4;i++){F ro=1.12f-.27f*i,ri=ro-.235f,R=L2(q.x,q.y-.02f);F d=max(max(R-ro,ri-R),max(fabsf(q.z-.13f*i)-.26f,.02f-q.y));u(h,d*.97f-.01f,m[i]);}break;}
 case 16:{const int m[6]={ES,LA,WH,UL,LA,WH};for(int i=0;i<6;i++){V w=p-V(-.45f,.22f,.3f-.1f*i);w=rz(w,-.62f+.27f*i);u(h,box(w-V(0,.78f,0),V(.24f,.86f,.03f),.025f),m[i]);}break;}
 case 17:{for(int i=0;i<3;i++){q=ry(p-V(0,0,-.55f+.5f*i),.25f);F z=q.z+.17f*sinf(q.x*4.2f+i*1.1f);F t=1.75f-.42f*i;u(h,box(V(q.x,q.y-t*.5f,z),V(.95f,t*.5f,.035f),.02f)*.72f,i==0?ES:i==1?WH:UL);}break;}
 }return h;}
static V BGc;static V lin(int c){auto f=[](F v){v/=255;return v<=.04045f?v/12.92f:powf((v+.055f)/1.055f,2.4f);};return{f(c>>16&255),f(c>>8&255),f(c&255)};}
static V alb(int m,V p){switch(m){case BG:return BGc;case UL:return lin(0x1F1FBE);case WH:return lin(0xEFECE6);case LA:return lin(0xC29A7C);case ES:return lin(0x3A2621);
 case PNT:{V q=ry(p,-.36f);V c=rx(q-V(0,1.16f,.02f),.16f);F x=c.x,y=c.y;if(L2(x-.26f,y-.2f)<.13f)return lin(0xC29A7C);F a=-.06f+.2f*sinf(x*3.1f+1.2f),b=-.2f+.13f*sinf(x*4.2f-1.f);if(y<b)return lin(0x3A2621);if(y<a)return lin(0x2424CF);return lin(0xE4DFD6);}
 case SCR:{V q=rx(ry(p,.3f)-V(-.05f,.8f,0),.62f);F x=q.x,y=q.y;F best=9;V pr;for(int i=0;i<=24;i++){F t=i/24.f,s=1-t;F X=s*s*s*-.55f+3*s*s*t*-.45f+3*s*t*t*.2f+t*t*t*.32f,Y=s*s*s*-.32f+3*s*s*t*.5f+3*s*t*t*.45f+t*t*t*-.02f;if(i){F dx=X-pr.x,dy=Y-pr.y,k=cl(((x-pr.x)*dx+(y-pr.y)*dy)/(dx*dx+dy*dy));best=min(best,L2(x-pr.x-k*dx,y-pr.y-k*dy));}pr=V(X,Y,0);}if(best<.028f)return lin(0x2424CF);if(L2(x+.55f,y+.32f)<.06f)return lin(0xC29A7C);return lin(0xEFECE6);}}return 1;}
struct Rn{uint32_t s;F operator()(){s^=s<<13;s^=s>>17;s^=s<<5;return(s>>8)*(1/16777216.f);}};
static bool hit(V o,V d,F&t,int&m,F tm){t=.004f;for(int i=0;i<220&&t<tm;i++){H h=map(o+d*t);if(h.d<.0007f+t*.00012f){m=h.m;return true;}t+=h.d*.92f;}return false;}
static V nor(V p){const F e=.0012f;F a=map(p+V(e,-e,-e)).d,b=map(p+V(-e,-e,e)).d,c=map(p+V(-e,e,-e)).d,d=map(p+V(e,e,e)).d;return nrm(V(a-b-c+d,-a-b+c+d,-a+b-c+d));}
static V LD=nrm(V(-.72f,.95f,.62f));
static V sky(V d,bool spec){V c=V(.62f,.6f,.58f)*(.55f+.45f*cl(d.y*.5f+.5f));if(spec){F a=dot(d,LD);V x=nrm(crs(V(0,1,0),LD)),y=crs(LD,x);if(a>0){F u1=dot(d,x)/a,v1=dot(d,y)/a;c=c+V(5,4.8f,4.5f)*(ss(.42f,.34f,fabsf(u1))*ss(.5f,.42f,fabsf(v1)));}V r=nrm(V(.95f,.35f,.3f));F b=dot(d,r);c=c+V(1.1f,1.1f,1.2f)*ss(.9f,.96f,b);}return c;}
int main(int c,char**v){K=atoi(v[1]);int W=atoi(v[2]),Ht=atoi(v[3]),N=atoi(v[4]);BGc=lin(strtol(v[5],0,16));F zoom=c>7?atof(v[7]):1;F cy=c>8?atof(v[8]):.9f;
 vector<F>o(W*Ht*3);V ro(0,1.75f,6.6f),ta(0,cy,0);V f=nrm(ta-ro),r=nrm(crs(f,V(0,1,0))),up=crs(r,f);F fl=(5.1f)*zoom;V lx=nrm(crs(V(0,1,0),LD)),ly=crs(LD,lx);
 #pragma omp parallel for schedule(dynamic,4)
 for(int j=0;j<Ht;j++)for(int i=0;i<W;i++){Rn R{(uint32_t)(j*7919+i*104729+77)|1};for(int k=0;k<8;k++)R();V sum;for(int s=0;s<N;s++){F x=(2*(i+R())-W)/Ht,y=-(2*(j+R())-Ht)/Ht;V d=nrm(f*fl+r*x+up*y),p=ro,th=1,L;bool spec=true;
  for(int b=0;b<4;b++){F t;int m;if(!hit(p,d,t,m,16)){L=L+th*sky(d,spec);break;}p=p+d*t;V n=nor(p);if(dot(n,d)>0)n=n*-1;F co=-dot(n,d);p=p+n*.004f;
   F fr=(m==BG)?0:(.045f+.955f*powf(1-cl(co),5))*(m==UL||m==ES?1.f:.6f);bool sp;if(b==0&&m!=BG){sp=R()<.4f;th=th*(sp?fr/.4f:(1-fr)/.6f);}else sp=R()<fr;if(sp){V rf=d+n*(2*co);F ro2=m==UL?.03f:.12f;rf=nrm(rf+V(R()-.5f,R()-.5f,R()-.5f)*ro2*2);if(dot(rf,n)<=0)break;d=rf;spec=true;continue;}
   th=th*alb(m,p);V l=nrm(LD+lx*((R()-.5f)*.5f)+ly*((R()-.5f)*.5f));F nl=dot(n,l);if(nl>0){F q;int mm;if(!hit(p,l,q,mm,9))L=L+th*V(1.62f,1.54f,1.45f)*nl;}
   F a=6.2832f*R(),z=2*R()-1,q=sqrtf(max(0.f,1-z*z));d=nrm(n+V(q*cosf(a),q*sinf(a),z)*.999f);spec=false;}
  L.x=min(L.x,6.f);L.y=min(L.y,6.f);L.z=min(L.z,6.f);sum=sum+L;}
  sum=sum*(.80f/N);F*q=&o[(j*W+i)*3];q[0]=sum.x;q[1]=sum.y;q[2]=sum.z;}
 vector<uint8_t>u8(W*Ht*3);for(size_t i=0;i<o.size();i++){F x=o[i];x=x<.75f?x:.75f+.25f*(1-expf(-(x-.75f)/.25f));x=x<=.0031308f?x*12.92f:1.055f*powf(x,1/2.4f)-.055f;u8[i]=(uint8_t)(cl(x)*255+.5f);}
 FILE*g=fopen(v[6],"wb");fprintf(g,"P6\n%d %d\n255\n",W,Ht);fwrite(u8.data(),1,u8.size(),g);fclose(g);}
