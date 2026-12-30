varying vec2 xy;
uniform float focus;
uniform float time;
void main(){
 vec2 p=xy/.527;
 float r=length(p),a=atan(p.y,p.x)+time;
 vec3 color=vec3(.009,.012,.023);
 for(int i=0;i<5;i++){
 float f=float(i);
 vec2 q=p+vec2(sin(time+f),cos(time+f))*.03*(1.+f);
 float l=length(q);
 float spot=pow(max(0.,1.-length(q-vec2(.23,-.35)+.09*f)*1.45),5.);
 color+=vec3(.14,.34,.44)*spot;
 color+=vec3(.13,.22,.28)*exp(-abs(l-.31-.137*f)*120.)*(.6+.4*sin(a*3.+f));
 }
 float k=cos(mod(a,.69813)-.34906)*r;
 float iris=.14+.31*focus;
 float blade=smoothstep(iris,iris+.014,k);
 color+=blade*(1.-smoothstep(.43,.76,r))*vec3(.11,.11,.135)*(.28+.72*fract(a*1.432+1.9*r));
 color+=vec3(.58,.24,.055)*exp(-abs(k-iris)*76.);
 vec2 reflected=reflect(normalize(vec3(.14*sin(time),.1,-1.)),normalize(vec3(p,sqrt(max(0.,1.-r*r))))).xy;
 color+=vec3(.56,.71,1.)*smoothstep(.54,.58,reflected.y)*(1.-smoothstep(.72,.76,reflected.y))*smoothstep(-.72,-.67,reflected.x)*(1.-smoothstep(.25,.31,reflected.x))*.64;
 color+=vec3(1.,.29,.06)*pow(max(0.,dot(reflected,vec2(.85,-.52))),16.)*.85;
 color+=vec3(.13,.2,.34)*pow(r,6.);
 color+=vec3(.8,.27,.075)*pow(focus,5.)*exp(-r*7.);
 gl_FragColor=vec4(color,1.);
}
