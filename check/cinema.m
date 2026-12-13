#import <Foundation/Foundation.h>
#import <AVFoundation/AVFoundation.h>
#import <CoreVideo/CoreVideo.h>
#import <ImageIO/ImageIO.h>
int main(int argc,const char**argv) {
 @autoreleasepool{
  const int w=1920,h=1080,fps=argc>3?atoi(argv[3]):60;
  NSString *base=argc>4?@(argv[4]):@"check/film";
  NSString *path=[[NSFileManager defaultManager].currentDirectoryPath stringByAppendingPathComponent:@(argv[1])];
  NSURL *dest=[NSURL fileURLWithPath:path]; NSError *err=nil;
  AVAssetWriter *out=[[AVAssetWriter alloc]initWithURL:dest fileType:AVFileTypeMPEG4 error:&err];
  if(!out){NSLog(@"%@",err);return 1;}
  NSDictionary *settings=@{AVVideoCodecKey:AVVideoCodecTypeH264, AVVideoWidthKey:@(w),AVVideoHeightKey:@(h),AVVideoCompressionPropertiesKey:@{AVVideoAverageBitRateKey:@(fps==60?31800000:15500000),AVVideoExpectedSourceFrameRateKey:@(fps),AVVideoMaxKeyFrameIntervalKey:@(fps*2),AVVideoProfileLevelKey:AVVideoProfileLevelH264HighAutoLevel}};
  AVAssetWriterInput *input=[AVAssetWriterInput assetWriterInputWithMediaType:AVMediaTypeVideo outputSettings:settings];
  input.expectsMediaDataInRealTime=NO;
  AVAssetWriterInputPixelBufferAdaptor* ad=[AVAssetWriterInputPixelBufferAdaptor assetWriterInputPixelBufferAdaptorWithAssetWriterInput:input sourcePixelBufferAttributes:@{(id)kCVPixelBufferPixelFormatTypeKey:@(kCVPixelFormatType_32BGRA),(id)kCVPixelBufferWidthKey:@(w),(id)kCVPixelBufferHeightKey:@(h)}];
  [out addInput:input];out.shouldOptimizeForNetworkUse=YES;
  if(![out startWriting]){NSLog(@"%@",out.error);return 2;}
  [out startSessionAtSourceTime:kCMTimeZero];
  CGColorSpaceRef rgb=CGColorSpaceCreateDeviceRGB();
  int count=atoi(argv[2]);
  for(int i=0;i<count;i++) @autoreleasepool{
   NSString *name=[NSString stringWithFormat:@"%@/%05d.jpg",base,i];
   NSData *data=[NSData dataWithContentsOfFile:name];if(!data){NSLog(@"missing %@",name);return 3;}
   CGImageSourceRef src=CGImageSourceCreateWithData((__bridge CFDataRef)data,NULL);
   CGImageRef frame=CGImageSourceCreateImageAtIndex(src,0,NULL);
   while(![input isReadyForMoreMediaData]){if(out.error){NSLog(@"%@",out.error);return 4;}[NSThread sleepForTimeInterval:.001];}
   CVPixelBufferRef pb;CVPixelBufferPoolCreatePixelBuffer(NULL,ad.pixelBufferPool,&pb);
   CVPixelBufferLockBaseAddress(pb,0);
   CGContextRef cg=CGBitmapContextCreate(CVPixelBufferGetBaseAddress(pb),w,h,8,CVPixelBufferGetBytesPerRow(pb),rgb,kCGBitmapByteOrder32Little|kCGImageAlphaPremultipliedFirst);
   CGContextDrawImage(cg,CGRectMake(0,0,w,h),frame);
   CGContextRelease(cg);CGImageRelease(frame);CFRelease(src);CVPixelBufferUnlockBaseAddress(pb,0);
   if(![ad appendPixelBuffer:pb withPresentationTime:CMTimeMake(i,fps)]){NSLog(@"%@",out.error);return 5;}
   CVPixelBufferRelease(pb);
  }
  [out endSessionAtSourceTime:CMTimeMake(count,fps)];
  [input markAsFinished];dispatch_semaphore_t sem=dispatch_semaphore_create(0);
  [out finishWritingWithCompletionHandler:^{dispatch_semaphore_signal(sem);}];dispatch_semaphore_wait(sem,DISPATCH_TIME_FOREVER);
  NSLog(@"Encoded %d frames, %@ s, status %ld %@",count,@(count/(double)fps),(long)out.status,out.error);
  if(out.status!=AVAssetWriterStatusCompleted)return 6;
 }
 return 0;
}
