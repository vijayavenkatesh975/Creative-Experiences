// Position-based 2D SPH following Clavet et al. Double density relaxation,
// velocity diffusion, free surface and wall constraints. x=0 on the axis, y up.
#include <cmath>
#include <cstdio>
#include <random>
#include <vector>
#include <algorithm>
using namespace std;
struct P{float x,y,u,v,dye,oldX,oldY;int next;};
struct Pair{int a,b;float q,nx,ny;};
constexpr float h=5;
vector<P> p;
vector<Pair> links;
int grid[4096];
float radius(float y){return y>257?min(96.f,27.f+(y-257)*.55f):clamp(49.f-(y-207)*.62f,27.f,49.f);}
void walls(P &a){
 a.y=clamp(a.y,10.f,380.f);
 float r=radius(a.y);a.x=clamp(a.x,-r,r);
}
void step(int tick){
 static mt19937 gen(21);static uniform_real_distribution<float> noise(-.12,.12);
 if(tick<1304&&tick%2==0){
 for(int sign:{-1,1})for(int j=-2;j<=2;j++)
 p.push_back({sign*(35.f+noise(gen)+j*2.12f),352,-sign*.49f+noise(gen)*.14f,-1.03f,sign>0?1.f:0.f});
 }
 fill(begin(grid),end(grid),-1);links.clear();
 int count=p.size();
 for(auto &a:p){if(a.y>218&&a.v>-.97f){a.v=-1.12f; a.u+=(a.y>270?(-a.x*.008f):0); }a.oldX=a.x;a.oldY=a.y;a.v-=.0105f;a.x+=a.u;a.y+=a.v;walls(a);}
 vector<float>rho(count),near(count),dx(count),dy(count);
 for(int i=0;i<count;i++){
 auto &a=p[i];int g=int(a.y/h)*48+int((a.x+110)/h);
 for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++)for(int l=grid[g+48*j+k];l!=-1;l=p[l].next){
 auto &b=p[l];float x=b.x-a.x,y=b.y-a.y,r=x*x+y*y;
 if(r>0&&r<h*h){r=sqrtf(r);float q=1-r/h;
 rho[i]+=q*q;rho[l]+=q*q;near[i]+=q*q*q;near[l]+=q*q*q;
 links.push_back({i,l,q,x/r,y/r});}
 }
 a.next=grid[g];grid[g]=i;
 }
 for(auto [i,j,q,nx,ny]:links){
 float force=q*(.055f*max(-.12f,rho[i]+rho[j]-3.88f)+.026f*q*(near[i]+near[j]));
 dx[i]-=nx*force;dy[i]-=ny*force;dx[j]+=nx*force;dy[j]+=ny*force;
 }
 for(int i=0;i<count;i++){
 auto &a=p[i];a.x+=dx[i];a.y+=dy[i];walls(a);
 a.u=(a.x-a.oldX)*(tick<1384?.994f:.955f);a.v=(a.y-a.oldY)*(tick<810?.994f:.955f);
 }
 for(auto [i,j,q,nx,ny]:links){
 auto &a=p[i];auto &b=p[j];float w=.046f*q;
 float du=(a.u-b.u)*w,dv=(a.v-b.v)*w,dc=(a.dye-b.dye)*.032f*q;
 a.u-=du;b.u+=du;a.v-=dv;b.v+=dv;a.dye-=dc;b.dye+=dc;
 }
}
int main(){
 for(int i=0;i<2310;i++){
 step(i);
 if(i%15==14){char path[100];sprintf(path,".qa/bake/liquid-%02d.bin",i/15);
 FILE*f=fopen(path,"wb");float top=0;
 for(auto &a:p){fwrite(&a.x,4,5,f);top=max(top,a.y);}
 fclose(f);printf("%d %zu %.1f\n",i/15,p.size(),top);}
 }
}
