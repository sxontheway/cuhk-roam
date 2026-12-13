#import <Foundation/Foundation.h>
#import <AVFoundation/AVFoundation.h>
#import <CoreVideo/CoreVideo.h>
#include <math.h>
#define W 960
#define H 540
static unsigned char green[H*W],a1[H*W],a2[H*W];
static int counts[16],flash[16],hist[16][512],frames[16];
static double mean[16],hf[16];
static int total,flashes,actual;
static double errTotal;
static int end24[]={72,144,204,300,360,444,504,576,648,708,780,840,900,972,1044,1116};
static inline float loss(const unsigned char* a,const unsigned char* b,int dx,int dy,int step){
 b+=dy*W+dx;int d=0;
 for(int y=-8;y<8;y+=step)for(int x=-8;x<8;x+=step){
  d+=abs(a[y*W+x]-b[y*W+x]);
 }
 return d*step*step/256.f;
}
static void scan(int i,int fr,unsigned char* cur,unsigned char* prev){
 int n=0,hot=0;double err=0,hi=0;
 for(int y=40;y<H-87;y+=21)for(int x=43;x<W-43;x+=23){
  int greenN=0;const int j=y*W+x;
  for(int v=-8;v<8;v+=2)for(int u=-8;u<8;u+=2)greenN+=green[j+v*W+u];
  if(greenN<42)continue;
  const unsigned char *a=cur+j,*b=prev+j;
  float d=100000;int mx=0,my=0;
  for(int yy=-16;yy<=16;yy+=2)for(int xx=-24;xx<=24;xx+=2){
    float e=loss(a,b,xx,yy,2);
    if(e<d){d=e;mx=xx;my=yy;}
  }
  for(int delta=1;delta>=1;delta--){
    int bx=mx,by=my;d=100000;
    for(int y=-3;y<=3;y++)for(int x=-3;x<=3;x++){
      float e=loss(a,b,x,y,1);
      if(e<d){d=e;mx=x;my=y;}
    }
    for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){
     int yy=by+y*delta,xx=bx+x*delta;
     float e=loss(a,b,xx,yy,delta);
     if(e<d){d=e;mx=xx;my=yy;}
    }
  }
  // Subpixel refinement with bilinear reprojection at half-resolution.
  b+=mx+my*W;
  for(int sy=-2;sy<=2;sy++)for(int sx=-2;sx<=2;sx++){
    if(!sx&&!sy)continue;
    float tx=abs(sx)*.25,ty=abs(sy)*.25;
    int ux=sx>0?1:-1,uy=sy>0?W:-W;float e=0;
    for(int v=-7;v<=7;v++)for(int u=-7;u<=7;u++){
     int k=v*W+u;
     float val=(b[k]*(1-tx)+b[k+ux]*tx)*(1-ty)+(b[k+uy]*(1-tx)+b[k+uy+ux]*tx)*ty;
     e+=fabsf((float)a[k]-val);
    }
    d=fminf(d,e/225.f);
  }
  err+=d;n++;
  if(d>8)hot++;
  hist[i][MIN(511,(int)(d*10))]++;
  for(int v=-6;v<=6;v++)for(int u=-6;u<=6;u++){
   int k=v*W+u;hi+=abs(4*a[k]-a[k+1]-a[k-1]-a[k+W]-a[k-W])/676.;
  }
 }
 if(n){
   printf("%d,%d,%d,%.3f,%d\n",i,fr,n,err/n,hot);
   mean[i]+=err;counts[i]+=n;flash[i]+=hot;frames[i]++;hf[i]+=hi;
   total+=n;flashes+=hot;errTotal+=err;
 }
}
int main(int argc,const char**argv){
 @autoreleasepool{
 NSString *path=[[NSFileManager defaultManager].currentDirectoryPath stringByAppendingPathComponent:@(argv[1])];
 AVURLAsset *movie=[AVURLAsset URLAssetWithURL:[NSURL fileURLWithPath:path] options:nil];
 AVAssetTrack *track=[movie tracksWithMediaType:AVMediaTypeVideo].firstObject;
 if(!track)return 1;
 NSError *err=nil;
 AVAssetReader *r=[[AVAssetReader alloc]initWithAsset:movie error:&err];
 AVAssetReaderTrackOutput *out=[[AVAssetReaderTrackOutput alloc]initWithTrack:track outputSettings:@{(id)kCVPixelBufferPixelFormatTypeKey:@(kCVPixelFormatType_32BGRA)}];
 out.alwaysCopiesSampleData=NO;[r addOutput:out];[r startReading];
 int fr=0,i=0,count=0,prevClip=-1,rate=lround(track.nominalFrameRate),test=argc>2?atoi(argv[2]):24;
 unsigned char *prev=a1,*cur=a2;
 double last=-1;int irregular=0;
 for(;;)@autoreleasepool{
  CMSampleBufferRef s=[out copyNextSampleBuffer];if(!s)break;
  double t=CMTimeGetSeconds(CMSampleBufferGetPresentationTimeStamp(s));
  if(last>=0&&fabs(t-last-1./rate)>.00001)irregular++;last=t;
  actual++;
  if(t+.00002<count*1./test){CFRelease(s);continue;}
  count++;
  while(i<15&&t+.0001>=end24[i]/24.)i++;
  CVPixelBufferRef p=CMSampleBufferGetImageBuffer(s);CVPixelBufferLockBaseAddress(p,kCVPixelBufferLock_ReadOnly);
  int stride=(int)CVPixelBufferGetBytesPerRow(p);
  if(CVPixelBufferGetWidth(p)!=1920||CVPixelBufferGetHeight(p)!=1080)return 2;
  const unsigned char *pixels=CVPixelBufferGetBaseAddress(p);
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){
   const unsigned char* pix=pixels+y*stride*2+x*8;
   int b=pix[0]+pix[4]+pix[stride]+pix[stride+4],g=pix[1]+pix[5]+pix[stride+1]+pix[stride+5],red=pix[2]+pix[6]+pix[stride+2]+pix[stride+6];
   green[y*W+x]=g*10>red*11&&g*20>b*21&&g>160;
   cur[y*W+x]=(red*54+g*183+b*19+512)>>10;
  }
  CVPixelBufferUnlockBaseAddress(p,kCVPixelBufferLock_ReadOnly);CFRelease(s);
  if(prevClip==i)scan(i,fr,cur,prev);
  prevClip=i;unsigned char *temp=prev;prev=cur;cur=temp;fr++;
 }
 if(r.status!=AVAssetReaderStatusCompleted)return 3;
 fprintf(stderr,"fps %d | frames %d | irregular %d | sampled %d Hz\n",rate,actual,irregular,test);
 fprintf(stderr,"scene  tiles     MAE  P95   >8    spatial detail\n");
 for(int i=0;i<16;i++)if(counts[i]){
   int acc=0,p95=0;
   for(int k=0;k<512;k++){acc+=hist[i][k];if(acc>=counts[i]*.95){p95=k;break;}}
   fprintf(stderr,"%02d %8d  %6.2f %5.1f  %5.2f%%  %.2f\n",i,counts[i],mean[i]/counts[i],p95*.1,flash[i]*100./counts[i],hf[i]/counts[i]);
 }
 fprintf(stderr,"all %d tiles | MAE %.3f | >8 %.3f%%\n",total,errTotal/total,flashes*100./total);
 }
}
