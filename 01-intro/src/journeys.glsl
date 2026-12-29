precision highp float;
varying vec2 uv0;
uniform sampler2D stone,perfume,chrome,mark;
uniform float t,aspect;
uniform int shot;
uniform vec2 origin;
#define S smoothstep
const vec3 fire=vec3(1.,.34,.055);
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float grit(vec2 p){return texture2D(stone,fract(p)).r;}
float edge(float x,float w){return 1.-S(w,w+max(.0005,fwidth(x)),abs(x));}
float cell(vec2 p){vec2 g=floor(p);float d=3.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
 vec2 o=vec2(float(i),float(j)),k=g+o;
 vec2 a=fract(p)-o-.15-.7*vec2(hash(k),hash(k+4.));
 d=min(d,dot(a,a));} return sqrt(d);}
vec3 mercury(vec2 p){
 vec2 q=.5+.46*vec2(sin(p.x*4.+.5),cos(p.y*3.+p.x));
 return texture2D(chrome,q).rgb;
}
vec4 micro(vec2 p){
 float r=length(p),a=atan(p.y,p.x);
 float journey=6.*S(.04,.61,t);
 vec2 q=rot(.24*journey)*p*exp2(-journey)*38.;
 float granules=cell(q)+.23*cell(q*5.)+.12*grit(q);
 vec2 grad=vec2(dFdx(granules),dFdy(granules));
 vec3 c=mercury(normalize(grad+vec2(.00001))*.35+q*.06)*.82+vec3(.13,.115,.105)*granules;
 c+=fire*.16/(.07+abs(granules-.59)*12.);
 float radius=S(.08,.43,t)*1.4;
 float alpha=1.-S(radius-.04,radius+.025,r+.05*granules);
 float roast=S(.42,.7,t);
 c=mix(c,vec3(.046,.016,.009)+.14*fire*grit(p),roast);
 float size=.002+S(.29,.59,t)*.34-S(.64,.99,t)*.341;
 vec2 b=rot(.9-t*2.)*p/size;
 b.x*=1.+.48*roast;
 float seam=b.x+.08*sin(b.y*4.);
 float d=length(b)+.05*roast*exp(-abs(seam)*18.);
 float z=sqrt(max(.0,1.-d*d));
 vec3 normal=normalize(vec3(b.x-.38*roast*sign(seam)*exp(-abs(seam)*9.),b.y,z)+.055*(grit(b)-.4));
 float light=max(.0,dot(normal,normalize(vec3(-.6,.8,.4))));
 vec3 bean=vec3(.37,.136,.047)*(.24+light*1.3)*(.48+grit(b*1.2)*1.35);
 bean+=vec3(.6,.34,.17)*pow(light,18.)*.65+fire*pow(1.-z,3.);
 bean*=.18+.82*S(.012,.088,abs(seam)+.024*grit(b));
 vec3 core=mix(mercury(normal.xy*.61)+.15,bean,roast);
 float inside=(1.-S(.989,1.,d))*S(.27,.32,t);
 c=mix(c,core,inside);
 return vec4(c,max(inside,alpha*(1.-S(.63,.92,t+r*.11))));
}
vec4 fluid(vec2 p){
 float amber=S(.28,.78,t);
 vec2 q=p+vec2(.04*sin(8.*t),t*1.35);
 float wave=.03*sin(q.x*16.+q.y*5.)+.015*sin(q.x*51.+t*19.);
 q.x+=.04*sin(q.y*9.+wave*20.);
 float light=.5+.5*sin(q.x*16.+sin(q.y*3.)+wave*6.);
 vec3 hue=mix(vec3(.36,.075,.012),vec3(1.,.56,.085),amber);
 vec3 c=hue*(.15+.43*light*light+.8*pow(light,12.))*exp(p.y*.78);
 for(int i=1;i<=3;i++){
 vec2 f=q*(4.+float(i)*5.)+vec2(float(i),t*float(i));
 vec2 b=fract(f)-.5;float d=length(b);
 float rad=.025+.17*hash(floor(f));
 c+=hue*(.22+max(0.,b.y*6.))*edge(d-rad,.009)*step(.54,hash(floor(f)+13.));
 }
 float surface=p.y+.02+wave-1.35*S(.09,.44,t)+.16;
 c+=vec3(1.,.73,.36)*.007/(.005+abs(surface));
 float a=(1.-S(-.015,.015,surface))*S(.01,.17,t);
 float exitWave=t+.11*length(p)+wave;
 a*=1.-S(.7,.92,exitWave);
 vec2 b=p-vec2(.09*sin(10.*t),.38-1.07*(t-.09));
 b.y/=1.32-.4*amber;
 float radius=.125*S(.12,.42,t)*(1.-S(.72,.99,t));
 float d=length(b)/max(radius,.0005);
 vec3 n=vec3(b/max(radius,.0005),sqrt(max(0.,1.-d*d)));
 vec3 ref=texture2D(perfume,vec2(.22,.34)+n.xy*(.45-.34*n.z)).rgb*amber;
 vec3 drop=hue*(.55+1.65*pow(d,5.)-n.y*.42)+ref*.75+vec3(1.4)*pow(max(0.,dot(n,normalize(vec3(-.4,.65,.7)))),48.);
 float mask=(1.-S(.97,1.,d))*S(.12,.22,t);
 return vec4(mix(c,drop,mask),max(a,mask));
}
vec4 prism(vec2 p){
 float k=S(.31,.74,t),r=length(p),angle=atan(p.y,p.x)+t*3.;
 vec2 q=rot(1.1*t)*p;
 float g=mix(abs(q.x),r,k)*8.-t*5.;
 float facet=abs(fract(g)-.5);
 vec2 uv=.5+rot(angle*.19)*(q*.48+vec2(facet*.43,0.));
 vec3 c=vec3(texture2D(perfume,uv+.018).r,texture2D(perfume,uv).g,texture2D(perfume,uv-.018).b);
 c+=vec3(.8,.92,1.)*.009/(.01+facet);
 float teeth=step(.55,fract(angle*5.093));
 float ring=fract(g+.16*teeth);
 float spec=pow(.5+.5*cos(angle*4.+r*6.),4.);
 vec3 alloy=vec3(.48,.52,.59)*(.2+spec*2.)*(.26+.74*S(.3,.33,ring));
 alloy+=fire*edge(ring-.35,.012)+vec3(.8)*edge(ring-.95,.02);
 c=mix(c,alloy,k);
 float aperture=1.-S(1.65*S(.12,.44,t),1.65*S(.12,.44,t)+.025,abs(q.x)+.07);
 return vec4(c,aperture*S(1.7*S(.65,1.,t)-.03,1.7*S(.65,1.,t)+.03,r));
}
vec4 city(vec2 p){
 float aerial=S(.31,.68,t);
 vec2 q=rot(mix(-.53,1.57,aerial))*p;
 q/=max(.18,1.-q.y*1.39*(1.-aerial));
 q*=mix(2.,11.,aerial)*exp2(-5.*S(.69,1.,t));
 q.y+=.16*(1.-aerial)*sin(q.x*4.+9.*t);
 vec2 block=abs(fract(q+.5)-.5);
 float d=max(block.x,block.y),grain=grit(q*.34);
 float road=S(.38,.4,d),id=hash(floor(q+.5));
 vec3 c=vec3(.195,.21,.23)*(.3+grain)*(.23+.77*(1.-road));
 c+=vec3(.28)*edge(d-.39,.012);
 vec2 tile=fract(q*5.);
 float roof=step(.14,min(tile.x,tile.y))*step(.17,hash(floor(q*5.)));
 vec3 site=vec3(.08,.11,.104)+(.15+.6*grain)*vec3(.34,.29,.25)*(1.+roof*id);
 site*=1.-.76*road;
 site+=vec3(.99,.71,.32)*edge(d-.48,.006)*step(.42,fract((q.x+q.y)*14.));
 site+=fire*edge(d-.35,.008)*(1.-step(.5,length(q)));
 c=mix(c,site,aerial);
 float a=1.-S(1.5*S(.16,.46,t),1.5*S(.16,.46,t)+.025,abs(p.x)+.09);
 a*=S(.34*S(.76,1.,t)-.012,.34*S(.76,1.,t)+.012,max(abs(q.x),abs(q.y)));
 return vec4(c,a*(1.-S(.95,1.,t)));
}
vec4 section(vec2 p){
 vec2 q=rot(-.17)*p;
 float zoom=exp2(-4.*S(.21,.68,t));
 vec2 uv=q*zoom+.43;
 float slice=q.x-4.*(t-.38);
 float aggregate=grit(uv)+.28*cell(uv*46.);
 vec3 c=vec3(.78,.73,.68)*aggregate;
 if(slice<0.){
 float steel=abs(fract(q.y*10.+q.x*.2)-.5);
 c*=.35;
 c+=vec3(.7,.65,.56)*pow(max(0.,1.-steel*5.),3.);
 c+=fire*.02/(.01+abs(slice));
 }
 float resolution=mix(52.,12.,S(.41,.72,t));
 vec2 grid=q*resolution;float height=hash(floor(grid));
 vec2 f=fract(grid);
 float line=edge(min(f.x,f.y),.04);
 vec3 voxel=vec3(.52,.43,.37)*height*(.5+step(f.y,f.x)*.5);
 vec3 network=fire*(line*(.26+height)+edge(f.x-.5,.018)*pow(.5+.5*cos(q.y*20.+t*40.+height*5.),6.));
 c=mix(c,mix(voxel,network,S(.6,.81,t)),S(.42,.59,t+height*.08));
 float a=1.-S(1.6*S(.12,.44,t),1.6*S(.12,.44,t)+.01,abs(q.x)+.07);
 return vec4(c,a*(1.-S(.68,.99,t+q.x*.17+height*.09)));
}
vec4 tunnel(vec2 p){
 vec3 c=vec3(.015);float a=0.;
 for(int i=0;i<12;i++){
 float z=float(i)-t*13.+2.;
 if(z<.08)continue;
 vec2 uv=rot(.23*z+.9*t)*p*z*vec2(.56,.87)+vec2(.33,.5);
 if(any(greaterThan(abs(uv-.5),vec2(.5))))continue;
 float m=texture2D(mark,uv).a*S(.08,.68,z);
 vec3 metal=mercury(uv+vec2(t,z));
 vec3 col=mix(fire,metal+.12,S(.18,.81,t))*min(1.,2.5/z);
 c+=(1.-a)*m*col;a+=(1.-a)*m;
 }
 return vec4(c,a*S(0.,.18,t)*(1.-S(.77,1.,t)));
}
void main(){
 vec2 p=(uv0-.5)*vec2(aspect,1.)-origin*(1.-S(.0,.36,t));
 if(shot==0)gl_FragColor=micro(p);
 else if(shot==1)gl_FragColor=fluid(p);
 else if(shot==2)gl_FragColor=prism(p);
 else if(shot==3)gl_FragColor=city(p);
 else if(shot==4)gl_FragColor=section(p);
 else gl_FragColor=tunnel(p);
}


