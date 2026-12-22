// A virtual second display for the test, alive as long as this program: vdisp <width> <height> <hidpi 0|1>
#import <AppKit/AppKit.h>
@interface CGVirtualDisplayMode : NSObject
- (instancetype)initWithWidth:(unsigned)w height:(unsigned)h refreshRate:(double)r;
@end
@interface CGVirtualDisplaySettings : NSObject
@property unsigned hiDPI; @property (strong) NSArray *modes;
@end
@interface CGVirtualDisplayDescriptor : NSObject
@property (strong) dispatch_queue_t queue; @property (strong) NSString *name; @property unsigned maxPixelsWide, maxPixelsHigh, serialNum, productID, vendorID; @property CGSize sizeInMillimeters;
@end
@interface CGVirtualDisplay : NSObject
- (instancetype)initWithDescriptor:(CGVirtualDisplayDescriptor *)d; - (BOOL)applySettings:(CGVirtualDisplaySettings *)s; @property (readonly) unsigned displayID;
@end
int main(int n, char **v) { @autoreleasepool { unsigned w = atoi(v[1]), h = atoi(v[2]), k = atoi(v[3]);
  CGVirtualDisplayDescriptor *d = [NSClassFromString(@"CGVirtualDisplayDescriptor") new]; if (!d) { puts("no virtual displays here"); return 1; }
  d.queue = dispatch_get_global_queue(0, 0); d.name = @"Test"; d.maxPixelsWide = w * (k + 1); d.maxPixelsHigh = h * (k + 1); d.sizeInMillimeters = CGSizeMake(330, 206); d.serialNum = 1; d.productID = 0x1234; d.vendorID = 0x3456;
  static CGVirtualDisplay *D; D = [[NSClassFromString(@"CGVirtualDisplay") alloc] initWithDescriptor:d]; CGVirtualDisplaySettings *s = [NSClassFromString(@"CGVirtualDisplaySettings") new]; s.hiDPI = k;
  s.modes = @[[[NSClassFromString(@"CGVirtualDisplayMode") alloc] initWithWidth:w height:h refreshRate:60]]; BOOL ok = [D applySettings:s]; printf("made %d id %u\n", ok, D.displayID); fflush(stdout); [[NSRunLoop mainRunLoop] addPort:[NSMachPort port] forMode:NSDefaultRunLoopMode]; for (;;) [[NSRunLoop mainRunLoop] runMode:NSDefaultRunLoopMode beforeDate:NSDate.distantFuture]; } }
